import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertVideoSchema, insertMessageSchema, insertSwipeSchema, updateUserProfileSchema } from "@shared/schema";
import multer from "multer";
import path from "path";

// Configure multer for video uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /mp4|mov|avi|mkv/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only video files are allowed'));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User profile routes
  app.put('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profileData = updateUserProfileSchema.parse(req.body);
      
      const updatedUser = await storage.updateUserProfile(userId, profileData);
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Discovery routes
  app.get('/api/discovery', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = parseInt(req.query.limit as string) || 10;
      const mode = req.query.mode as string || 'smart'; // 'smart', 'nearby', 'trending'
      
      if (mode === 'smart') {
        const { RecommendationEngine } = await import('./recommendationEngine');
        const engine = new RecommendationEngine(storage as any);
        const recommendations = await engine.getSmartRecommendations(userId, limit);
        res.json(recommendations);
      } else if (mode === 'trending') {
        const { RecommendationEngine } = await import('./recommendationEngine');
        const engine = new RecommendationEngine(storage as any);
        const trending = await engine.getTrendingUsers(userId, limit);
        res.json(trending);
      } else {
        // Default discovery
        const users = await storage.getUsersForDiscovery(userId, limit);
        res.json(users);
      }
    } catch (error) {
      console.error("Error fetching discovery users:", error);
      res.status(500).json({ message: "Failed to fetch discovery users" });
    }
  });

  // Location-based discovery
  app.post('/api/discovery/nearby', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { latitude, longitude, maxDistance = 50, limit = 10 } = req.body;
      
      if (!latitude || !longitude) {
        return res.status(400).json({ message: "Location coordinates required" });
      }
      
      const { LocationService } = await import('./locationService');
      const locationService = new LocationService(storage as any);
      const nearbyUsers = await locationService.getUsersWithinDistance(
        userId, latitude, longitude, maxDistance, limit
      );
      
      res.json(nearbyUsers);
    } catch (error) {
      console.error("Error fetching nearby users:", error);
      res.status(500).json({ message: "Failed to fetch nearby users" });
    }
  });

  // Swipe routes
  app.post('/api/swipe', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const swipeData = insertSwipeSchema.parse({
        ...req.body,
        swiperId: userId,
      });
      
      // Check if already swiped
      const existingSwipe = await storage.getSwipe(userId, swipeData.swipedId);
      if (existingSwipe) {
        return res.status(400).json({ message: "Already swiped on this user" });
      }
      
      const swipe = await storage.createSwipe(swipeData);
      
      // Check if it's a match
      const isMatch = swipeData.direction !== 'left';
      let matchId = null;
      
      if (isMatch) {
        const mutualSwipe = await storage.getSwipe(swipeData.swipedId, userId);
        if (mutualSwipe && (mutualSwipe.direction === 'right' || mutualSwipe.direction === 'super')) {
          const matches = await storage.getUserMatches(userId);
          const match = matches.find(m => 
            (m.user1Id === userId && m.user2Id === swipeData.swipedId) ||
            (m.user1Id === swipeData.swipedId && m.user2Id === userId)
          );
          matchId = match?.id || null;
        }
      }
      
      res.json({ swipe, isMatch: !!matchId, matchId });
    } catch (error) {
      console.error("Error creating swipe:", error);
      res.status(500).json({ message: "Failed to create swipe" });
    }
  });

  // Match routes
  app.get('/api/matches', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const matches = await storage.getUserMatches(userId);
      
      // Get user details for each match
      const matchesWithUsers = await Promise.all(
        matches.map(async (match) => {
          const otherUserId = match.user1Id === userId ? match.user2Id : match.user1Id;
          const otherUser = await storage.getUser(otherUserId);
          const messages = await storage.getMatchMessages(match.id);
          const lastMessage = messages[messages.length - 1];
          
          return {
            ...match,
            otherUser,
            lastMessage,
            unreadCount: messages.filter(m => m.senderId !== userId && !m.isRead).length,
          };
        })
      );
      
      res.json(matchesWithUsers);
    } catch (error) {
      console.error("Error fetching matches:", error);
      res.status(500).json({ message: "Failed to fetch matches" });
    }
  });

  // Message routes
  app.get('/api/matches/:matchId/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { matchId } = req.params;
      
      // Verify user is part of this match
      const match = await storage.getMatchById(matchId);
      if (!match || (match.user1Id !== userId && match.user2Id !== userId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const messages = await storage.getMatchMessages(matchId);
      
      // Mark messages as read
      await storage.markMessagesAsRead(matchId, userId);
      
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post('/api/matches/:matchId/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { matchId } = req.params;
      
      // Verify user is part of this match
      const match = await storage.getMatchById(matchId);
      if (!match || (match.user1Id !== userId && match.user2Id !== userId)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const messageData = insertMessageSchema.parse({
        ...req.body,
        matchId,
        senderId: userId,
      });
      
      const message = await storage.createMessage(messageData);
      res.json(message);
    } catch (error) {
      console.error("Error creating message:", error);
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  // Video routes
  app.post('/api/videos', isAuthenticated, upload.single('video'), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      if (!req.file) {
        return res.status(400).json({ message: "No video file provided" });
      }
      
      const videoData = insertVideoSchema.parse({
        userId,
        url: `/uploads/${req.file.filename}`,
        duration: parseInt(req.body.duration) || 0,
      });
      
      const video = await storage.createVideo(videoData);
      res.json(video);
    } catch (error) {
      console.error("Error uploading video:", error);
      res.status(500).json({ message: "Failed to upload video" });
    }
  });

  app.get('/api/videos/user/:userId', async (req, res) => {
    try {
      const { userId } = req.params;
      const videos = await storage.getUserVideos(userId);
      res.json(videos);
    } catch (error) {
      console.error("Error fetching user videos:", error);
      res.status(500).json({ message: "Failed to fetch user videos" });
    }
  });

  app.post('/api/videos/:videoId/view', async (req, res) => {
    try {
      const { videoId } = req.params;
      await storage.incrementVideoViews(videoId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error incrementing video views:", error);
      res.status(500).json({ message: "Failed to increment video views" });
    }
  });

  // Stats routes
  app.get('/api/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const matches = await storage.getUserMatches(userId);
      const videos = await storage.getUserVideos(userId);
      const unreadMessages = await storage.getUnreadMessageCount(userId);
      
      const videoViews = videos.reduce((total, video) => total + (video.views || 0), 0);
      const videoLikes = videos.reduce((total, video) => total + (video.likes || 0), 0);
      
      res.json({
        matchCount: matches.length,
        videoViews,
        superLikes: videoLikes,
        unreadMessages,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Enhanced analytics
  app.get('/api/analytics/engagement', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { AnalyticsService } = await import('./analyticsService');
      const analytics = new AnalyticsService(storage as any);
      const engagement = await analytics.getUserEngagementStats(userId);
      
      if (!engagement) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json(engagement);
    } catch (error) {
      console.error("Error fetching engagement analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // Location analytics for heat map
  app.get('/api/analytics/locations', isAuthenticated, async (req: any, res) => {
    try {
      const locationData = await storage.getLocationAnalytics();
      res.json(locationData);
    } catch (error) {
      console.error("Error fetching location analytics:", error);
      res.status(500).json({ message: "Failed to fetch location analytics" });
    }
  });

  // Data seeding endpoint (development only)
  app.post('/api/seed-data', async (req, res) => {
    try {
      if (process.env.NODE_ENV !== 'development') {
        return res.status(403).json({ message: "Data seeding only available in development" });
      }
      
      const { seedDatabase } = await import('./dataSeeder');
      await seedDatabase();
      
      res.json({ 
        success: true, 
        message: "Database seeded successfully with authentic Thai dating profiles" 
      });
    } catch (error) {
      console.error("Error seeding database:", error);
      res.status(500).json({ message: "Failed to seed database" });
    }
  });

  // Serve uploaded files
  app.use('/uploads', express.static('uploads'));

  const httpServer = createServer(app);
  return httpServer;
}
