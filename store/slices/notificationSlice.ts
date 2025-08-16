import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Platform } from 'react-native';
import { getApiUrl, API_CONFIG } from '@/constants/Config';

export interface PushNotification {
  id: number;
  userId: number;
  title: string;
  body: string;
  data?: any;
  type: 'event_join' | 'event_update' | 'chat_message' | 'review_received' | 'event_reminder' | 'general';
  read: boolean;
  createdAt: string;
  eventId?: number;
  senderId?: number;
}

export interface NotificationSettings {
  eventJoins: boolean;
  eventUpdates: boolean;
  chatMessages: boolean;
  reviewsReceived: boolean;
  eventReminders: boolean;
  pushNotifications: boolean;
  emailNotifications: boolean;
}

interface NotificationState {
  notifications: PushNotification[];
  unreadCount: number;
  settings: NotificationSettings;
  expoPushToken: string | null;
  isLoading: boolean;
  error: string | null;
  permissionGranted: boolean;
}

const initialState: NotificationState = {
  notifications: [],
  unreadCount: 0,
  settings: {
    eventJoins: true,
    eventUpdates: true,
    chatMessages: true,
    reviewsReceived: true,
    eventReminders: true,
    pushNotifications: true,
    emailNotifications: false,
  },
  expoPushToken: null,
  isLoading: false,
  error: null,
  permissionGranted: false,
};

// Configure notification handler - disabled for Expo Go compatibility
// Notifications.setNotificationHandler({
//   handleNotification: async () => ({
//     shouldShowAlert: true,
//     shouldPlaySound: true,
//     shouldSetBadge: true,
//   }),
// });

// Async thunks
export const registerForPushNotifications = createAsyncThunk(
  'notifications/registerForPushNotifications',
  async (_, { getState, rejectWithValue }) => {
    try {
      // Notifications disabled for Expo Go compatibility
      console.log('📱 Push notifications disabled for Expo Go compatibility');
      return rejectWithValue('Push notifications not available in Expo Go');
    } catch (error) {
      return rejectWithValue('Failed to register for push notifications');
    }
  }
);

export const fetchNotifications = createAsyncThunk(
  'notifications/fetchNotifications',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.NOTIFICATIONS), {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to fetch notifications');
      }

      const data = await response.json();
      return data.notifications;
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const markNotificationAsRead = createAsyncThunk(
  'notifications/markAsRead',
  async (notificationId: number, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.MARK_NOTIFICATION_READ(notificationId)), {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to mark notification as read');
      }

      return notificationId;
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const markAllNotificationsAsRead = createAsyncThunk(
  'notifications/markAllAsRead',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.MARK_ALL_NOTIFICATIONS_READ), {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to mark all notifications as read');
      }

      return true;
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const updateNotificationSettings = createAsyncThunk(
  'notifications/updateSettings',
  async (settings: Partial<NotificationSettings>, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.NOTIFICATION_SETTINGS), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(settings),
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to update notification settings');
      }

      const data = await response.json();
      return data.settings;
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const sendTestNotification = createAsyncThunk(
  'notifications/sendTest',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.SEND_TEST_NOTIFICATION), {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to send test notification');
      }

      return true;
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const deleteNotification = createAsyncThunk(
  'notifications/delete',
  async (notificationId: number, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.DELETE_NOTIFICATION(notificationId)), {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to delete notification');
      }

      return notificationId;
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    
    addNotification: (state, action: PayloadAction<PushNotification>) => {
      state.notifications.unshift(action.payload);
      if (!action.payload.read) {
        state.unreadCount += 1;
      }
    },
    
    removeNotification: (state, action: PayloadAction<number>) => {
      const notification = state.notifications.find(n => n.id === action.payload);
      if (notification && !notification.read) {
        state.unreadCount -= 1;
      }
      state.notifications = state.notifications.filter(n => n.id !== action.payload);
    },
    
    updateNotificationBadge: (state) => {
      // Badge count disabled for Expo Go compatibility
      console.log('🔢 Badge count update disabled for Expo Go');
    },
    
    clearAllNotifications: (state) => {
      state.notifications = [];
      state.unreadCount = 0;
      // Badge count disabled for Expo Go compatibility
      console.log('🧹 Clear all notifications - badge count disabled for Expo Go');
    },
    
    setExpoPushToken: (state, action: PayloadAction<string>) => {
      state.expoPushToken = action.payload;
    },
    
    setPermissionGranted: (state, action: PayloadAction<boolean>) => {
      state.permissionGranted = action.payload;
    },
  },
  
  extraReducers: (builder) => {
    builder
      // Register for push notifications
      .addCase(registerForPushNotifications.fulfilled, (state, action) => {
        state.expoPushToken = (action.payload as any)?.token || null;
        state.permissionGranted = (action.payload as any)?.permissionGranted || false;
        state.error = null;
      })
      .addCase(registerForPushNotifications.rejected, (state, action) => {
        state.error = action.payload as string;
        state.permissionGranted = false;
      })
      
      // Fetch notifications
      .addCase(fetchNotifications.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.isLoading = false;
        state.notifications = action.payload;
        state.unreadCount = action.payload.filter((n: PushNotification) => !n.read).length;
        // Badge count disabled for Expo Go compatibility
        console.log('📨 Notifications fetched - badge count disabled for Expo Go');
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Mark notification as read
      .addCase(markNotificationAsRead.fulfilled, (state, action) => {
        const notificationId = action.payload;
        const notification = state.notifications.find(n => n.id === notificationId);
        if (notification && !notification.read) {
          notification.read = true;
          state.unreadCount -= 1;
          // Badge count disabled for Expo Go compatibility
          console.log('✅ Notification marked as read - badge count disabled for Expo Go');
        }
      })
      
      // Mark all notifications as read
      .addCase(markAllNotificationsAsRead.fulfilled, (state) => {
        state.notifications.forEach(notification => {
          notification.read = true;
        });
        state.unreadCount = 0;
        // Badge count disabled for Expo Go compatibility
        console.log('✅ All notifications marked as read - badge count disabled for Expo Go');
      })
      
      // Update notification settings
      .addCase(updateNotificationSettings.fulfilled, (state, action) => {
        state.settings = action.payload;
      })
      
      // Delete notification
      .addCase(deleteNotification.fulfilled, (state, action) => {
        const notificationId = action.payload;
        const notification = state.notifications.find(n => n.id === notificationId);
        if (notification && !notification.read) {
          state.unreadCount -= 1;
        }
        state.notifications = state.notifications.filter(n => n.id !== notificationId);
        // Badge count disabled for Expo Go compatibility
        console.log('🗑️ Notification deleted - badge count disabled for Expo Go');
      });
  },
});

export const {
  clearError,
  addNotification,
  removeNotification,
  updateNotificationBadge,
  clearAllNotifications,
  setExpoPushToken,
  setPermissionGranted,
} = notificationSlice.actions;

export default notificationSlice.reducer;