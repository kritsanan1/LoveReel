import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import { eq, and, ne, sql, desc, asc } from 'drizzle-orm';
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
import type { IStorage } from "./storage";

export class DatabaseStorage implements IStorage {
  private db;

  constructor() {
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL environment variable is required");
    }
    const client = neon(process.env.DATABASE_URL);
    this.db = drizzle(client);
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUser = await this.getUser(userData.id!);
    
    if (existingUser) {
      // Update existing user
      const result = await this.db
        .update(users)
        .set({
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          profileImageUrl: userData.profileImageUrl,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userData.id!))
        .returning();
      return result[0];
    } else {
      // Create new user
      const result = await this.db
        .insert(users)
        .values({
          id: userData.id!,
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          profileImageUrl: userData.profileImageUrl,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returning();
      return result[0];
    }
  }

  async updateUserProfile(id: string, profile: UpdateUserProfile): Promise<User | undefined> {
    const result = await this.db
      .update(users)
      .set({
        ...profile,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  async getUsersForDiscovery(userId: string, limit: number = 10): Promise<User[]> {
    // Get users that haven't been swiped on by the current user
    const swipedUserIds = await this.db
      .select({ swipedId: swipes.swipedId })
      .from(swipes)
      .where(eq(swipes.swiperId, userId));

    const swipedIds = swipedUserIds.map(s => s.swipedId);
    
    if (swipedIds.length > 0) {
      return await this.db
        .select()
        .from(users)
        .where(and(
          ne(users.id, userId),
          sql`users.id NOT IN (${sql.join(swipedIds.map(id => sql`${id}`), sql`, `)})`
        ))
        .limit(limit)
        .orderBy(sql`RANDOM()`);
    } else {
      return await this.db
        .select()
        .from(users)
        .where(ne(users.id, userId))
        .limit(limit)
        .orderBy(sql`RANDOM()`);
    }
  }

  // Video operations
  async createVideo(video: InsertVideo): Promise<Video> {
    const result = await this.db
      .insert(videos)
      .values({
        ...video,
        createdAt: new Date(),
      })
      .returning();
    return result[0];
  }

  async getUserVideos(userId: string): Promise<Video[]> {
    return await this.db
      .select()
      .from(videos)
      .where(eq(videos.userId, userId))
      .orderBy(desc(videos.createdAt));
  }

  async getVideoById(id: string): Promise<Video | undefined> {
    const result = await this.db.select().from(videos).where(eq(videos.id, id)).limit(1);
    return result[0];
  }

  async incrementVideoViews(videoId: string): Promise<void> {
    await this.db
      .update(videos)
      .set({ views: sql`${videos.views} + 1` })
      .where(eq(videos.id, videoId));
  }

  // Swipe operations
  async createSwipe(swipe: InsertSwipe): Promise<Swipe> {
    const result = await this.db
      .insert(swipes)
      .values({
        ...swipe,
        createdAt: new Date(),
      })
      .returning();
    return result[0];
  }

  async getSwipe(swiperId: string, swipedId: string): Promise<Swipe | undefined> {
    const result = await this.db
      .select()
      .from(swipes)
      .where(and(eq(swipes.swiperId, swiperId), eq(swipes.swipedId, swipedId)))
      .limit(1);
    return result[0];
  }

  // Match operations
  async createMatch(match: InsertMatch): Promise<Match> {
    const result = await this.db
      .insert(matches)
      .values({
        ...match,
        createdAt: new Date(),
      })
      .returning();
    return result[0];
  }

  async getUserMatches(userId: string): Promise<Match[]> {
    return await this.db
      .select()
      .from(matches)
      .where(sql`${matches.user1Id} = ${userId} OR ${matches.user2Id} = ${userId}`)
      .orderBy(desc(matches.createdAt));
  }

  async getMatchById(id: string): Promise<Match | undefined> {
    const result = await this.db.select().from(matches).where(eq(matches.id, id)).limit(1);
    return result[0];
  }

  // Message operations
  async createMessage(message: InsertMessage): Promise<Message> {
    const result = await this.db
      .insert(messages)
      .values({
        ...message,
        createdAt: new Date(),
      })
      .returning();
    return result[0];
  }

  async getMatchMessages(matchId: string): Promise<Message[]> {
    return await this.db
      .select()
      .from(messages)
      .where(eq(messages.matchId, matchId))
      .orderBy(asc(messages.createdAt));
  }

  async markMessagesAsRead(matchId: string, userId: string): Promise<void> {
    await this.db
      .update(messages)
      .set({ isRead: true })
      .where(and(
        eq(messages.matchId, matchId),
        ne(messages.senderId, userId)
      ));
  }

  async getUnreadMessageCount(userId: string): Promise<number> {
    // Get all matches for the user
    const userMatches = await this.getUserMatches(userId);
    const matchIds = userMatches.map(m => m.id);
    
    if (matchIds.length === 0) return 0;
    
    const result = await this.db
      .select({ count: sql<number>`count(*)` })
      .from(messages)
      .where(and(
        sql`${messages.matchId} IN (${matchIds.map(() => '?').join(', ')})`,
        ne(messages.senderId, userId),
        eq(messages.isRead, false)
      ));
    
    return result[0]?.count || 0;
  }

  async getLocationAnalytics() {
    // Get user counts by location
    const locationStats = await this.db
      .select({
        location: users.location,
        latitude: users.latitude,
        longitude: users.longitude,
        userCount: sql<number>`count(*)`,
        avgAge: sql<number>`round(avg(${users.age}))`,
        interests: sql<string[]>`array_agg(DISTINCT unnest(${users.interests}))`
      })
      .from(users)
      .where(and(
        isNotNull(users.location),
        isNotNull(users.latitude),
        isNotNull(users.longitude)
      ))
      .groupBy(users.location, users.latitude, users.longitude)
      .orderBy(sql`count(*) DESC`);

    // Calculate match rates for each location
    const locationData = await Promise.all(
      locationStats.map(async (stat) => {
        // Extract city from location string
        const city = stat.location?.split(',')[0]?.trim() || 'Unknown';
        const province = stat.location?.split(',')[1]?.trim() || 'Thailand';

        // Get users from this location
        const locationUsers = await this.db
          .select({ id: users.id })
          .from(users)
          .where(eq(users.location, stat.location));

        const userIds = locationUsers.map(u => u.id);

        if (userIds.length === 0) {
          return {
            city,
            province,
            latitude: stat.latitude!,
            longitude: stat.longitude!,
            userCount: stat.userCount,
            matchRate: 0,
            avgAge: stat.avgAge || 0,
            topInterests: []
          };
        }

        // Calculate match rate for this location
        const totalSwipes = await this.db
          .select({ count: sql<number>`count(*)` })
          .from(swipes)
          .where(sql`${swipes.swiperId} IN (${sql.join(userIds.map(id => sql`${id}`), sql`, `)})`);

        const totalMatches = await this.db
          .select({ count: sql<number>`count(*)` })
          .from(matches)
          .where(sql`${matches.user1Id} IN (${sql.join(userIds.map(id => sql`${id}`), sql`, `)}) OR ${matches.user2Id} IN (${sql.join(userIds.map(id => sql`${id}`), sql`, `)})`);

        const matchRate = totalSwipes[0]?.count > 0 
          ? Math.round((totalMatches[0]?.count || 0) / totalSwipes[0].count * 100)
          : 0;

        // Get top interests (clean up the array)
        const topInterests = stat.interests
          ? stat.interests
              .filter(interest => interest && interest.length > 0)
              .slice(0, 8)
          : [];

        return {
          city,
          province,
          latitude: stat.latitude!,
          longitude: stat.longitude!,
          userCount: stat.userCount,
          matchRate,
          avgAge: stat.avgAge || 0,
          topInterests
        };
      })
    );

    return locationData;
  }
}