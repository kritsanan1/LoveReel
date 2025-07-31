import { DatabaseStorage } from './dbStorage';

export class AnalyticsService {
  private storage: DatabaseStorage;

  constructor(storage: DatabaseStorage) {
    this.storage = storage;
  }

  // Get user engagement metrics
  async getUserEngagementStats(userId: string) {
    const user = await this.storage.getUser(userId);
    if (!user) return null;

    const matches = await this.storage.getUserMatches(userId);
    const videos = await this.storage.getUserVideos(userId);
    const unreadMessages = await this.storage.getUnreadMessageCount(userId);

    // Calculate total views and likes across all videos
    const totalViews = videos.reduce((sum, video) => sum + (video.views || 0), 0);
    const totalLikes = videos.reduce((sum, video) => sum + (video.likes || 0), 0);

    // Calculate response rate (simplified)
    let responseRate = 0;
    if (matches.length > 0) {
      let responsiveMatches = 0;
      for (const match of matches) {
        const messages = await this.storage.getMatchMessages(match.id);
        if (messages.length > 1) responsiveMatches++; // Has conversation
      }
      responseRate = (responsiveMatches / matches.length) * 100;
    }

    return {
      totalMatches: matches.length,
      totalVideos: videos.length,
      totalViews,
      totalLikes,
      unreadMessages,
      responseRate: Math.round(responseRate),
      profileCompleteness: this.calculateProfileCompleteness(user),
      lastActive: user.updatedAt || user.createdAt
    };
  }

  // Calculate profile completeness percentage
  private calculateProfileCompleteness(user: any): number {
    let score = 0;
    const fields = [
      'firstName', 'lastName', 'bio', 'age', 'location', 
      'interests', 'profileImageUrl', 'preferences'
    ];

    fields.forEach(field => {
      if (user[field] && user[field] !== '') {
        if (field === 'interests' && Array.isArray(user[field]) && user[field].length > 0) {
          score += 1;
        } else if (field === 'bio' && user[field].length >= 50) {
          score += 1; // Reward detailed bio
        } else if (field !== 'interests' && field !== 'bio') {
          score += 1;
        }
      }
    });

    return Math.round((score / fields.length) * 100);
  }

  // Get platform-wide statistics
  async getPlatformStats() {
    // This would typically use aggregation queries
    // For now, we'll use basic counting from our storage interface
    
    const stats = {
      totalUsers: 0,
      totalMatches: 0,
      totalMessages: 0,
      activeUsers: 0, // Users active in last 7 days
      averageAge: 0,
      topLocations: [] as string[],
      popularInterests: [] as string[]
    };

    // Note: These would be more efficiently implemented with proper SQL aggregation
    // This is a simplified version for demonstration

    return stats;
  }

  // Get user's swipe analytics
  async getSwipeAnalytics(userId: string) {
    // This would require additional queries to get swipe data
    // For now, return basic structure
    return {
      totalSwipes: 0,
      rightSwipes: 0,
      leftSwipes: 0,
      superLikes: 0,
      matchRate: 0, // Percentage of right swipes that became matches
      popularityScore: 0 // How often this user gets swiped right
    };
  }
}