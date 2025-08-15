// Mock API service for development when backend is not available

export const mockUsers = [
  {
    id: 1,
    email: 'demo@example.com',
    firstName: 'Demo',
    lastName: 'User',
    profilePicture: 'https://via.placeholder.com/120',
    bio: 'This is a demo user account for testing the app.',
    interests: ['Music', 'Technology', 'Sports'],
    role: 'user',
    isVerified: true,
    averageRating: 4.5,
    totalRatings: 24,
    fcmToken: 'mock-fcm-token',
  },
];

export const mockEvents = [
  {
    id: 1,
    title: 'Local Music Festival',
    description: 'Join us for an amazing evening of live music featuring local artists. Food trucks, craft beer, and great vibes guaranteed!',
    location: 'Central Park, New York, NY',
    latitude: 40.7829,
    longitude: -73.9654,
    startDateTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    endDateTime: new Date(Date.now() + 28 * 60 * 60 * 1000).toISOString(),
    maxAttendees: 100,
    currentAttendees: 42,
    tags: ['Music', 'Outdoor', 'Social'],
    images: ['https://via.placeholder.com/400x200'],
    status: 'upcoming',
    isPrivate: false,
    requiresApproval: false,
    averageRating: 4.2,
    totalRatings: 8,
    likes: 35,
    creatorId: 1,
    creator: {
      id: 1,
      firstName: 'Demo',
      lastName: 'User',
      profilePicture: 'https://via.placeholder.com/40',
      isVerified: true,
      averageRating: 4.5,
    },
    isJoined: false,
    isLiked: false,
    joinStatus: 'pending',
  },
  {
    id: 2,
    title: 'Tech Meetup: React Native',
    description: 'Learn about the latest React Native features and best practices. Perfect for developers of all skill levels.',
    location: 'Tech Hub, San Francisco, CA',
    latitude: 37.7749,
    longitude: -122.4194,
    startDateTime: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
    endDateTime: new Date(Date.now() + 51 * 60 * 60 * 1000).toISOString(),
    maxAttendees: 50,
    currentAttendees: 28,
    tags: ['Technology', 'Education', 'Networking'],
    images: ['https://via.placeholder.com/400x200'],
    status: 'upcoming',
    isPrivate: false,
    requiresApproval: true,
    averageRating: 4.8,
    totalRatings: 12,
    likes: 18,
    creatorId: 1,
    creator: {
      id: 1,
      firstName: 'Demo',
      lastName: 'User',
      profilePicture: 'https://via.placeholder.com/40',
      isVerified: true,
      averageRating: 4.5,
    },
    isJoined: true,
    isLiked: true,
    joinStatus: 'joined',
  },
  {
    id: 3,
    title: 'Food Truck Friday',
    description: 'Weekly gathering of the best food trucks in the city. Try amazing cuisine from around the world!',
    location: 'Downtown Square, Austin, TX',
    latitude: 30.2672,
    longitude: -97.7431,
    startDateTime: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString(),
    endDateTime: new Date(Date.now() + 76 * 60 * 60 * 1000).toISOString(),
    maxAttendees: null,
    currentAttendees: 156,
    tags: ['Food', 'Social', 'Outdoor'],
    images: ['https://via.placeholder.com/400x200'],
    status: 'upcoming',
    isPrivate: false,
    requiresApproval: false,
    averageRating: 4.6,
    totalRatings: 89,
    likes: 203,
    creatorId: 1,
    creator: {
      id: 1,
      firstName: 'Demo',
      lastName: 'User',
      profilePicture: 'https://via.placeholder.com/40',
      isVerified: true,
      averageRating: 4.5,
    },
    isJoined: false,
    isLiked: false,
    joinStatus: 'pending',
  },
];

export const mockNotifications = [
  {
    id: 1,
    title: 'New Attendee',
    message: 'Sarah joined your event "Local Music Festival"',
    type: 'event_join',
    isRead: false,
    data: { eventId: 1, userId: 2 },
    createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
  },
  {
    id: 2,
    title: 'Event Update',
    message: 'The location for "Tech Meetup: React Native" has been updated',
    type: 'event_update',
    isRead: false,
    data: { eventId: 2 },
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 3,
    title: 'New Message',
    message: 'You have a new message in "Food Truck Friday" chat',
    type: 'new_message',
    isRead: true,
    data: { eventId: 3, messageId: 1 },
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
];

// Mock API functions
export const mockApiService = {
  // Auth
  login: async (credentials: { email: string; password: string }) => {
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network delay
    
    if (credentials.email === 'demo@example.com' && credentials.password === 'password') {
      return {
        user: mockUsers[0],
        token: 'mock-jwt-token-12345',
      };
    }
    throw new Error('Invalid credentials');
  },

  register: async (userData: any) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newUser = {
      ...mockUsers[0],
      id: Date.now(),
      ...userData,
      role: 'user',
      isVerified: false,
      averageRating: 0,
      totalRatings: 0,
    };
    
    return {
      user: newUser,
      token: 'mock-jwt-token-' + Date.now(),
    };
  },

  // Events
  getEvents: async (filters: any = {}) => {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    let filteredEvents = [...mockEvents];
    
    // Apply filters
    if (filters.tags?.length) {
      filteredEvents = filteredEvents.filter(event =>
        event.tags.some(tag => filters.tags.includes(tag))
      );
    }
    
    if (filters.status) {
      filteredEvents = filteredEvents.filter(event => event.status === filters.status);
    }
    
    return {
      events: filteredEvents,
      hasMore: false,
      total: filteredEvents.length,
    };
  },

  createEvent: async (eventData: any) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newEvent = {
      ...eventData,
      id: Date.now(),
      currentAttendees: 1,
      averageRating: 0,
      totalRatings: 0,
      likes: 0,
      creatorId: 1,
      creator: mockUsers[0],
      isJoined: true,
      isLiked: false,
      joinStatus: 'joined',
    };
    
    return newEvent;
  },

  // Notifications
  getNotifications: async () => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return {
      notifications: mockNotifications,
      unreadCount: mockNotifications.filter(n => !n.isRead).length,
    };
  },
};

// Helper to check if we should use mock API
export const shouldUseMockApi = () => {
  // You can add logic here to determine when to use mock API
  // For example, check if backend is reachable
  return false; // Set to true during development when backend is not available
};