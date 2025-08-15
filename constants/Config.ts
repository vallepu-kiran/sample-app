import { Platform } from 'react-native';
import { getBackendUrl } from '@/utils/networkConfig';

// API Configuration
export const API_CONFIG = {
  // Backend is running on port 5000
  BASE_URL: getBackendUrl(),
  
  // API endpoints
  ENDPOINTS: {
    // Auth
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    GOOGLE_AUTH: '/api/auth/google',
    PROFILE: '/api/auth/profile',
    FCM_TOKEN: '/api/auth/fcm-token',
    
    // Events
    EVENTS: '/api/events',
    EVENT_BY_ID: (id: number) => `/api/events/${id}`,
    JOIN_EVENT: (id: number) => `/api/events/${id}/join`,
    LEAVE_EVENT: (id: number) => `/api/events/${id}/leave`,
    LIKE_EVENT: (id: number) => `/api/events/${id}/like`,
    
    // Messages
    SEND_MESSAGE: (eventId: number) => `/api/messages/events/${eventId}`,
    GET_MESSAGES: (eventId: number) => `/api/messages/events/${eventId}`,
    EDIT_MESSAGE: (messageId: number) => `/api/messages/${messageId}`,
    DELETE_MESSAGE: (messageId: number) => `/api/messages/${messageId}`,
    
    // Reviews
    CREATE_REVIEW: (eventId: number) => `/api/reviews/events/${eventId}`,
    GET_EVENT_REVIEWS: (eventId: number) => `/api/reviews/events/${eventId}`,
    GET_USER_REVIEWS: (userId: number) => `/api/reviews/users/${userId}`,
    
    // Notifications
    NOTIFICATIONS: '/api/notifications',
    MARK_NOTIFICATION_READ: (id: number) => `/api/notifications/${id}/read`,
    MARK_ALL_READ: '/api/notifications/read-all',
    DELETE_NOTIFICATION: (id: number) => `/api/notifications/${id}`,
  },
};

// Helper function to get full URL
export const getApiUrl = (endpoint: string): string => {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};

// App Configuration
export const APP_CONFIG = {
  NAME: 'Local Events',
  VERSION: '1.0.0',
  
  // Pagination
  DEFAULT_PAGE_SIZE: 10,
  MAX_PAGE_SIZE: 50,
  
  // Map configuration
  DEFAULT_MAP_RADIUS: 25, // km
  MAX_MAP_RADIUS: 100, // km
  
  // File upload limits
  MAX_IMAGE_SIZE: 5 * 1024 * 1024, // 5MB
  MAX_IMAGES_PER_EVENT: 5,
  
  // Socket.IO configuration
  SOCKET_URL: getBackendUrl(),
  SOCKET_OPTIONS: {
    autoConnect: false,
    transports: ['websocket'],
  },
};

// Feature flags
export const FEATURES = {
  GOOGLE_AUTH: true,
  PUSH_NOTIFICATIONS: true,
  REAL_TIME_CHAT: true,
  LOCATION_SERVICES: true,
  IMAGE_UPLOAD: true,
  REVIEWS_SYSTEM: true,
};

// Development flags
export const DEV_CONFIG = {
  ENABLE_FLIPPER: __DEV__,
  ENABLE_LOGS: __DEV__,
  MOCK_API: false, // Always use real API
};