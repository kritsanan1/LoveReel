import { DatabaseStorage } from './dbStorage';

// Thai dating app seed data with authentic profiles
const seedUsers = [
  {
    id: 'user_1_bangkok',
    email: 'somchai@example.com',
    firstName: 'Somchai',
    lastName: 'Jaidee',
    bio: 'Software developer from Bangkok. Love hiking, street food, and weekend trips to the islands.',
    age: 28,
    location: 'Bangkok, Thailand',
    latitude: 13.7563,
    longitude: 100.5018,
    interests: ['Technology', 'Travel', 'Food', 'Photography'],
    preferences: {
      ageRange: { min: 24, max: 35 },
      maxDistance: 50,
      interests: ['Travel', 'Food', 'Adventure']
    },
    profileImageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face'
  },
  {
    id: 'user_2_bangkok',
    email: 'ploy@example.com',
    firstName: 'Ploy',
    lastName: 'Thanakit',
    bio: 'Marketing manager who loves art galleries, cooking Thai food, and yoga classes.',
    age: 26,
    location: 'Bangkok, Thailand',
    latitude: 13.7463,
    longitude: 100.5318,
    interests: ['Art', 'Cooking', 'Yoga', 'Music'],
    preferences: {
      ageRange: { min: 25, max: 32 },
      maxDistance: 30,
      interests: ['Art', 'Music', 'Fitness']
    },
    profileImageUrl: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400&h=400&fit=crop&crop=face'
  },
  {
    id: 'user_3_chiang_mai',
    email: 'kamon@example.com',
    firstName: 'Kamon',
    lastName: 'Ruengrit',
    bio: 'English teacher in Chiang Mai. Mountain biker, coffee enthusiast, and temple explorer.',
    age: 30,
    location: 'Chiang Mai, Thailand',
    latitude: 18.7883,
    longitude: 98.9853,
    interests: ['Education', 'Cycling', 'Coffee', 'Culture'],
    preferences: {
      ageRange: { min: 26, max: 35 },
      maxDistance: 40,
      interests: ['Education', 'Adventure', 'Culture']
    },
    profileImageUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face'
  },
  {
    id: 'user_4_phuket',
    email: 'niran@example.com',
    firstName: 'Niran',
    lastName: 'Srisuk',
    bio: 'Beach lover from Phuket. Diving instructor, sunset photographer, and local food guide.',
    age: 32,
    location: 'Phuket, Thailand',
    latitude: 7.8804,
    longitude: 98.3923,
    interests: ['Diving', 'Photography', 'Food', 'Ocean'],
    preferences: {
      ageRange: { min: 28, max: 38 },
      maxDistance: 60,
      interests: ['Ocean', 'Adventure', 'Photography']
    },
    profileImageUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop&crop=face'
  },
  {
    id: 'user_5_bangkok',
    email: 'apinya@example.com',
    firstName: 'Apinya',
    lastName: 'Wongsa',
    bio: 'Graphic designer with passion for Thai traditional arts and modern design.',
    age: 29,
    location: 'Bangkok, Thailand',
    latitude: 13.7363,
    longitude: 100.5218,
    interests: ['Design', 'Art', 'Culture', 'Fashion'],
    preferences: {
      ageRange: { min: 27, max: 35 },
      maxDistance: 25,
      interests: ['Art', 'Design', 'Culture']
    },
    profileImageUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&crop=face'
  },
  {
    id: 'user_6_pattaya',
    email: 'thanaporn@example.com',
    firstName: 'Thanaporn',
    lastName: 'Boonjit',
    bio: 'Nurse who loves beach walks, Thai boxing training, and helping others.',
    age: 27,
    location: 'Pattaya, Thailand',
    latitude: 12.9236,
    longitude: 100.8825,
    interests: ['Healthcare', 'Sports', 'Beach', 'Fitness'],
    preferences: {
      ageRange: { min: 25, max: 33 },
      maxDistance: 45,
      interests: ['Sports', 'Fitness', 'Healthcare']
    },
    profileImageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop&crop=face'
  }
];

export async function seedDatabase() {
  console.log('🌱 Starting database seeding...');
  const storage = new DatabaseStorage();
  
  try {
    // Seed users
    for (const userData of seedUsers) {
      const existingUser = await storage.getUser(userData.id);
      if (!existingUser) {
        await storage.upsertUser(userData);
        console.log(`✓ Created user: ${userData.firstName} ${userData.lastName}`);
      } else {
        console.log(`- User already exists: ${userData.firstName} ${userData.lastName}`);
      }
    }
    
    console.log(`🎉 Database seeding completed! Added ${seedUsers.length} users to the system.`);
    
    // Create some sample interactions
    await createSampleInteractions(storage);
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

async function createSampleInteractions(storage: DatabaseStorage) {
  console.log('🤝 Creating sample interactions...');
  
  try {
    // Create some swipes between users
    const sampleSwipes = [
      { swiperId: 'user_1_bangkok', swipedId: 'user_2_bangkok', direction: 'right' as const },
      { swiperId: 'user_2_bangkok', swipedId: 'user_1_bangkok', direction: 'right' as const }, // Match!
      { swiperId: 'user_1_bangkok', swipedId: 'user_5_bangkok', direction: 'super' as const },
      { swiperId: 'user_3_chiang_mai', swipedId: 'user_1_bangkok', direction: 'right' as const },
      { swiperId: 'user_4_phuket', swipedId: 'user_6_pattaya', direction: 'right' as const },
      { swiperId: 'user_6_pattaya', swipedId: 'user_4_phuket', direction: 'right' as const }, // Match!
    ];
    
    for (const swipe of sampleSwipes) {
      const existingSwipe = await storage.getSwipe(swipe.swiperId, swipe.swipedId);
      if (!existingSwipe) {
        await storage.createSwipe(swipe);
        console.log(`✓ Created swipe: ${swipe.swiperId} → ${swipe.swipedId} (${swipe.direction})`);
      }
    }
    
    // Create matches for mutual swipes
    const matches = [
      { user1Id: 'user_1_bangkok', user2Id: 'user_2_bangkok', status: 'matched' as const },
      { user1Id: 'user_4_phuket', user2Id: 'user_6_pattaya', status: 'matched' as const },
    ];
    
    for (const match of matches) {
      const userMatches = await storage.getUserMatches(match.user1Id);
      const existingMatch = userMatches.find(m => 
        (m.user1Id === match.user1Id && m.user2Id === match.user2Id) ||
        (m.user1Id === match.user2Id && m.user2Id === match.user1Id)
      );
      
      if (!existingMatch) {
        const createdMatch = await storage.createMatch(match);
        console.log(`✓ Created match: ${match.user1Id} ↔ ${match.user2Id}`);
        
        // Add some sample messages
        await storage.createMessage({
          matchId: createdMatch.id,
          senderId: match.user1Id,
          content: 'Hi! Nice to match with you! 😊',
          messageType: 'text'
        });
        
        await storage.createMessage({
          matchId: createdMatch.id,
          senderId: match.user2Id,
          content: 'Hello! Thanks for the super like! How are you?',
          messageType: 'text'
        });
        
        console.log(`✓ Added sample messages for match: ${createdMatch.id}`);
      }
    }
    
    console.log('🎉 Sample interactions created successfully!');
    
  } catch (error) {
    console.error('❌ Error creating sample interactions:', error);
    throw error;
  }
}