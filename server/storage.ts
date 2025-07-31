import {
  users,
  videos,
  matches,
  messages,
  swipes,
  type User,
  type UpsertUser,
  type Video,
  type InsertVideo,
  type Match,
  type InsertMatch,
  type Message,
  type InsertMessage,
  type Swipe,
  type InsertSwipe,
  type UpdateUserProfile,
} from "@shared/schema";
import { randomUUID } from "crypto";

// Interface for storage operations
export interface IStorage {
  // User operations - mandatory for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserProfile(id: string, profile: UpdateUserProfile): Promise<User | undefined>;
  getUsersForDiscovery(userId: string, limit?: number): Promise<User[]>;
  
  // Video operations
  createVideo(video: InsertVideo): Promise<Video>;
  getUserVideos(userId: string): Promise<Video[]>;
  getVideoById(id: string): Promise<Video | undefined>;
  incrementVideoViews(videoId: string): Promise<void>;
  
  // Swipe operations
  createSwipe(swipe: InsertSwipe): Promise<Swipe>;
  getSwipe(swiperId: string, swipedId: string): Promise<Swipe | undefined>;
  
  // Match operations
  createMatch(match: InsertMatch): Promise<Match>;
  getUserMatches(userId: string): Promise<Match[]>;
  getMatchById(id: string): Promise<Match | undefined>;
  
  // Message operations
  createMessage(message: InsertMessage): Promise<Message>;
  getMatchMessages(matchId: string): Promise<Message[]>;
  markMessagesAsRead(matchId: string, userId: string): Promise<void>;
  getUnreadMessageCount(userId: string): Promise<number>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private videos: Map<string, Video>;
  private matches: Map<string, Match>;
  private messages: Map<string, Message>;
  private swipes: Map<string, Swipe>;

  constructor() {
    this.users = new Map();
    this.videos = new Map();
    this.matches = new Map();
    this.messages = new Map();
    this.swipes = new Map();
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUser = this.users.get(userData.id!);
    
    if (existingUser) {
      const updatedUser: User = {
        ...existingUser,
        ...userData,
        updatedAt: new Date(),
      };
      this.users.set(userData.id!, updatedUser);
      return updatedUser;
    }
    
    const newUser: User = {
      id: userData.id || randomUUID(),
      email: userData.email || null,
      firstName: userData.firstName || null,
      lastName: userData.lastName || null,
      profileImageUrl: userData.profileImageUrl || null,
      bio: userData.bio || null,
      age: userData.age || null,
      location: userData.location || null,
      latitude: userData.latitude || null,
      longitude: userData.longitude || null,
      interests: userData.interests || [],
      preferences: userData.preferences || null,
      isPremium: userData.isPremium || false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.users.set(newUser.id, newUser);
    return newUser;
  }

  async updateUserProfile(id: string, profile: UpdateUserProfile): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser: User = {
      ...user,
      ...profile,
      updatedAt: new Date(),
    };
    
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getUsersForDiscovery(userId: string, limit = 10): Promise<User[]> {
    const currentUser = this.users.get(userId);
    if (!currentUser) return [];
    
    // Get users that haven't been swiped on yet
    const swipedUserIds = new Set();
    for (const swipe of Array.from(this.swipes.values())) {
      if (swipe.swiperId === userId) {
        swipedUserIds.add(swipe.swipedId);
      }
    }
    
    const discoveryUsers = Array.from(this.users.values())
      .filter(user => 
        user.id !== userId && 
        !swipedUserIds.has(user.id) &&
        user.age !== null &&
        user.latitude !== null &&
        user.longitude !== null
      )
      .slice(0, limit);
    
    return discoveryUsers;
  }

  // Video operations
  async createVideo(videoData: InsertVideo): Promise<Video> {
    const video: Video = {
      id: randomUUID(),
      userId: videoData.userId,
      url: videoData.url,
      thumbnail: videoData.thumbnail || null,
      duration: videoData.duration || null,
      views: 0,
      likes: 0,
      createdAt: new Date(),
    };
    
    this.videos.set(video.id, video);
    return video;
  }

  async getUserVideos(userId: string): Promise<Video[]> {
    return Array.from(this.videos.values())
      .filter(video => video.userId === userId)
      .sort((a, b) => {
        const timeA = a.createdAt?.getTime() || 0;
        const timeB = b.createdAt?.getTime() || 0;
        return timeB - timeA;
      });
  }

  async getVideoById(id: string): Promise<Video | undefined> {
    return this.videos.get(id);
  }

  async incrementVideoViews(videoId: string): Promise<void> {
    const video = this.videos.get(videoId);
    if (video) {
      video.views = (video.views || 0) + 1;
      this.videos.set(videoId, video);
    }
  }

  // Swipe operations
  async createSwipe(swipeData: InsertSwipe): Promise<Swipe> {
    const swipe: Swipe = {
      id: randomUUID(),
      ...swipeData,
      createdAt: new Date(),
    };
    
    this.swipes.set(swipe.id, swipe);
    
    // Check for mutual match
    if (swipeData.direction === 'right' || swipeData.direction === 'super') {
      const mutualSwipe = Array.from(this.swipes.values()).find(s => 
        s.swiperId === swipeData.swipedId && 
        s.swipedId === swipeData.swiperId && 
        (s.direction === 'right' || s.direction === 'super')
      );
      
      if (mutualSwipe) {
        // Create match
        await this.createMatch({
          user1Id: swipeData.swiperId,
          user2Id: swipeData.swipedId,
          status: 'matched',
        });
      }
    }
    
    return swipe;
  }

  async getSwipe(swiperId: string, swipedId: string): Promise<Swipe | undefined> {
    return Array.from(this.swipes.values()).find(s => 
      s.swiperId === swiperId && s.swipedId === swipedId
    );
  }

  // Match operations
  async createMatch(matchData: InsertMatch): Promise<Match> {
    const match: Match = {
      id: randomUUID(),
      user1Id: matchData.user1Id,
      user2Id: matchData.user2Id,
      status: matchData.status || null,
      createdAt: new Date(),
    };
    
    this.matches.set(match.id, match);
    return match;
  }

  async getUserMatches(userId: string): Promise<Match[]> {
    return Array.from(this.matches.values())
      .filter(match => 
        (match.user1Id === userId || match.user2Id === userId) &&
        match.status === 'matched'
      )
      .sort((a, b) => {
        const timeA = a.createdAt?.getTime() || 0;
        const timeB = b.createdAt?.getTime() || 0;
        return timeB - timeA;
      });
  }

  async getMatchById(id: string): Promise<Match | undefined> {
    return this.matches.get(id);
  }

  // Message operations
  async createMessage(messageData: InsertMessage): Promise<Message> {
    const message: Message = {
      id: randomUUID(),
      matchId: messageData.matchId,
      senderId: messageData.senderId,
      content: messageData.content,
      messageType: messageData.messageType || null,
      isRead: false,
      createdAt: new Date(),
    };
    
    this.messages.set(message.id, message);
    return message;
  }

  async getMatchMessages(matchId: string): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter(message => message.matchId === matchId)
      .sort((a, b) => {
        const timeA = a.createdAt?.getTime() || 0;
        const timeB = b.createdAt?.getTime() || 0;
        return timeA - timeB;
      });
  }

  async markMessagesAsRead(matchId: string, userId: string): Promise<void> {
    for (const message of Array.from(this.messages.values())) {
      if (message.matchId === matchId && message.senderId !== userId) {
        message.isRead = true;
        this.messages.set(message.id, message);
      }
    }
  }

  async getUnreadMessageCount(userId: string): Promise<number> {
    const userMatches = await this.getUserMatches(userId);
    const matchIds = userMatches.map(m => m.id);
    
    return Array.from(this.messages.values())
      .filter(message => 
        matchIds.includes(message.matchId) && 
        message.senderId !== userId && 
        !message.isRead
      ).length;
  }
}

import { DatabaseStorage } from './dbStorage';

export const storage = new DatabaseStorage();
