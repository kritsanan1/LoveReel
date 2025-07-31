import { DatabaseStorage } from './dbStorage';
import { LocationService } from './locationService';
import type { User } from '@shared/schema';

export class RecommendationEngine {
  private storage: DatabaseStorage;
  private locationService: LocationService;

  constructor(storage: DatabaseStorage) {
    this.storage = storage;
    this.locationService = new LocationService(storage);
  }

  // Calculate compatibility score between two users
  calculateCompatibilityScore(user1: User, user2: User): number {
    let score = 0;

    // Age compatibility (0-30 points)
    if (user1.preferences && user2.age) {
      const ageRange = user1.preferences as any;
      if (ageRange.ageRange && 
          user2.age >= ageRange.ageRange.min && 
          user2.age <= ageRange.ageRange.max) {
        score += 30;
      }
    }

    // Interest compatibility (0-40 points)
    if (user1.interests && user2.interests) {
      const commonInterests = user1.interests.filter(interest => 
        user2.interests!.includes(interest)
      );
      score += Math.min(commonInterests.length * 10, 40);
    }

    // Location proximity (0-30 points)
    if (user1.latitude && user1.longitude && user2.latitude && user2.longitude) {
      const distance = this.locationService.calculateDistance(
        user1.latitude, user1.longitude,
        user2.latitude, user2.longitude
      );
      
      if (distance <= 10) score += 30;
      else if (distance <= 25) score += 20;
      else if (distance <= 50) score += 10;
    }

    return Math.min(score, 100); // Cap at 100
  }

  // Get smart recommendations based on user preferences and behavior
  async getSmartRecommendations(userId: string, limit: number = 10): Promise<(User & { compatibilityScore: number, distance?: number })[]> {
    const currentUser = await this.storage.getUser(userId);
    if (!currentUser) return [];

    let candidates: User[] = [];

    // If user has location, prioritize nearby users
    if (currentUser.latitude && currentUser.longitude) {
      const preferences = currentUser.preferences as any;
      const maxDistance = preferences?.maxDistance || 50;
      candidates = await this.locationService.getUsersWithinDistance(
        userId,
        currentUser.latitude,
        currentUser.longitude,
        maxDistance,
        limit * 2
      );
    } else {
      // Fallback to general discovery
      candidates = await this.storage.getUsersForDiscovery(userId, limit * 2);
    }

    // Calculate compatibility scores and sort
    const recommendations = candidates
      .map(candidate => ({
        ...candidate,
        compatibilityScore: this.calculateCompatibilityScore(currentUser, candidate),
        distance: currentUser.latitude && currentUser.longitude && candidate.latitude && candidate.longitude
          ? this.locationService.calculateDistance(
              currentUser.latitude, currentUser.longitude,
              candidate.latitude, candidate.longitude
            )
          : undefined
      }))
      .sort((a, b) => {
        // Primary sort: compatibility score (descending)
        if (b.compatibilityScore !== a.compatibilityScore) {
          return b.compatibilityScore - a.compatibilityScore;
        }
        // Secondary sort: distance (ascending, if available)
        if (a.distance !== undefined && b.distance !== undefined) {
          return a.distance - b.distance;
        }
        return 0;
      })
      .slice(0, limit);

    return recommendations;
  }

  // Get trending users (most liked/swiped recently)
  async getTrendingUsers(userId: string, limit: number = 5): Promise<User[]> {
    // This would typically involve more complex analytics
    // For now, return users with most recent activity
    const allUsers = await this.storage.getUsersForDiscovery(userId, limit * 2);
    
    // Simulate trending by shuffling and taking recent profiles
    return allUsers
      .sort(() => Math.random() - 0.5)
      .slice(0, limit);
  }
}