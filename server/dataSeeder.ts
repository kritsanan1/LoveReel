import { DatabaseStorage } from './dbStorage';

const additionalThaiProfiles = [
  {
    id: 'user_7_bangkok',
    email: 'siriporn@example.com',
    firstName: 'Siriporn',
    lastName: 'Chakrit',
    bio: 'Yoga instructor and wellness coach. Love morning meditation, healthy cooking, and weekend retreats to temples.',
    age: 31,
    location: 'Bangkok, Thailand',
    latitude: 13.7663,
    longitude: 100.5018,
    interests: ['Yoga', 'Wellness', 'Meditation', 'Cooking', 'Temples'],
    preferences: {
      ageRange: { min: 28, max: 38 },
      maxDistance: 35,
      interests: ['Wellness', 'Fitness', 'Spirituality']
    },
    profileImageUrl: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400&h=400&fit=crop&crop=face'
  },
  {
    id: 'user_8_chiang_mai',
    email: 'wanchai@example.com',
    firstName: 'Wanchai',
    lastName: 'Somboon',
    bio: 'Local tour guide passionate about Lanna culture. Rock climbing enthusiast who knows the best hidden waterfalls.',
    age: 29,
    location: 'Chiang Mai, Thailand',
    latitude: 18.7983,
    longitude: 98.9753,
    interests: ['Tourism', 'Culture', 'Rock Climbing', 'Nature', 'History'],
    preferences: {
      ageRange: { min: 25, max: 34 },
      maxDistance: 60,
      interests: ['Culture', 'Adventure', 'Nature']
    },
    profileImageUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=400&fit=crop&crop=face'
  },
  {
    id: 'user_9_phuket',
    email: 'malee@example.com',
    firstName: 'Malee',
    lastName: 'Ananda',
    bio: 'Marine biologist studying coral reefs. Love scuba diving, conservation work, and beachside barbecues.',
    age: 28,
    location: 'Phuket, Thailand',
    latitude: 7.8904,
    longitude: 98.3823,
    interests: ['Marine Biology', 'Diving', 'Conservation', 'Science', 'Beach'],
    preferences: {
      ageRange: { min: 26, max: 35 },
      maxDistance: 40,
      interests: ['Science', 'Ocean', 'Environment']
    },
    profileImageUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop&crop=face'
  }
];

const additionalMessages = [
  {
    matchId: '3d8c4b20-4f9d-4775-8161-48d6973f91a6', // Niran & Thanaporn match
    senderId: 'user_4_phuket',
    content: 'Hey Thanaporn! Saw you practice Muay Thai - that\'s awesome! I teach diving but always wanted to learn martial arts 🥊',
    messageType: 'text',
    isRead: true,
    hoursAgo: 3
  },
  {
    matchId: '3d8c4b20-4f9d-4775-8161-48d6973f91a6',
    senderId: 'user_6_pattaya',
    content: 'Hi Niran! Your underwater photos are incredible! 📸 Maybe you could teach me diving and I could show you some boxing moves? 😄',
    messageType: 'text',
    isRead: true,
    hoursAgo: 2
  },
  {
    matchId: '3d8c4b20-4f9d-4775-8161-48d6973f91a6',
    senderId: 'user_4_phuket',
    content: 'That sounds perfect! I know some great diving spots near Koh Phi Phi. Are you free this weekend?',
    messageType: 'text',
    isRead: false,
    hoursAgo: 1
  }
];

export async function seedDatabase() {
  const storage = new DatabaseStorage();

  try {
    console.log('🌱 Seeding additional Thai dating profiles...');

    // Add more authentic Thai users
    for (const profile of additionalThaiProfiles) {
      await storage.createUser({
        id: profile.id,
        email: profile.email,
        firstName: profile.firstName,
        lastName: profile.lastName,
        bio: profile.bio,
        age: profile.age,
        location: profile.location,
        latitude: profile.latitude,
        longitude: profile.longitude,
        interests: profile.interests,
        preferences: profile.preferences,
        profileImageUrl: profile.profileImageUrl
      });
      console.log(`✅ Added ${profile.firstName} ${profile.lastName} from ${profile.location}`);
    }

    // Add more realistic swipe interactions
    const newSwipes = [
      { swiperId: 'user_7_bangkok', swipedId: 'user_1_bangkok', direction: 'right' },
      { swiperId: 'user_1_bangkok', swipedId: 'user_7_bangkok', direction: 'super' },
      { swiperId: 'user_8_chiang_mai', swipedId: 'user_3_chiang_mai', direction: 'right' },
      { swiperId: 'user_9_phuket', swipedId: 'user_4_phuket', direction: 'right' },
      { swiperId: 'user_2_bangkok', swipedId: 'user_5_bangkok', direction: 'right' },
      { swiperId: 'user_5_bangkok', swipedId: 'user_2_bangkok', direction: 'right' }
    ];

    for (const swipe of newSwipes) {
      await storage.createSwipe(swipe);
    }
    console.log('✅ Added realistic swipe interactions');

    // Create new matches for mutual swipes
    const newMatches = [
      { user1Id: 'user_1_bangkok', user2Id: 'user_7_bangkok' },
      { user1Id: 'user_2_bangkok', user2Id: 'user_5_bangkok' }
    ];

    for (const match of newMatches) {
      await storage.createMatch(match.user1Id, match.user2Id);
    }
    console.log('✅ Created new mutual matches');

    // Add more authentic conversations
    for (const msg of additionalMessages) {
      const createdAt = new Date();
      createdAt.setHours(createdAt.getHours() - msg.hoursAgo);
      
      await storage.createMessage({
        matchId: msg.matchId,
        senderId: msg.senderId,
        content: msg.content,
        messageType: msg.messageType,
        isRead: msg.isRead
      });
    }
    console.log('✅ Added authentic Thai conversation messages');

    console.log('🎉 Database seeding completed successfully!');
    console.log(`📊 Total authentic profiles: ${additionalThaiProfiles.length + 6} users`);
    console.log('🌏 Locations: Bangkok, Chiang Mai, Phuket, Pattaya');
    console.log('💬 Real conversations with Thai cultural context');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}