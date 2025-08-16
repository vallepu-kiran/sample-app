import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import * as SecureStore from 'expo-secure-store';
import { API_CONFIG, DEV_CONFIG, getApiUrl } from '@/constants/Config';
import { mockApiService } from '@/services/mockApi';
import { apiClient } from '@/utils/apiClient';

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  profilePicture?: string;
  bio?: string;
  interests?: string[];
  role: 'user' | 'moderator' | 'admin';
  isVerified: boolean;
  averageRating: number;
  totalRatings: number;
  fcmToken?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
}

const initialState: AuthState = {
  user: null,
  token: null,
  isLoading: false,
  error: null,
  isAuthenticated: false,
};

// Async thunks
export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials: { email: string; password: string }, { rejectWithValue }) => {
    try {
      console.log('📝 Login credentials:', { email: credentials.email, password: '***' });
      
      const data = await apiClient.post(API_CONFIG.ENDPOINTS.LOGIN, credentials);
      
      console.log('🔍 Raw backend response:', data);
      
      // Extract data from the backend response structure
      const responseData = data.data || data;
      const user = responseData.user;
      const token = responseData.token;
      
      console.log('✅ Login successful:', { 
        userId: user?.id, 
        email: user?.email, 
        tokenType: typeof token,
        token: token ? String(token).substring(0, 20) + '...' : 'null'
      });
      
      // Store token securely - ensure it's a string
      if (token) {
        await SecureStore.setItemAsync('authToken', String(token));
      } else {
        throw new Error('No token received from server');
      }
      
      // Cache user data to avoid excessive API calls
      if (user) {
        await SecureStore.setItemAsync('userData', JSON.stringify(user));
      }
      
      // Return in the expected format
      return {
        user: user,
        token: token
      };
    } catch (error) {
      console.log('🚨 Network error during login:', error);
      
      // In development, try mock API if real API fails
      if (__DEV__ && credentials.email === 'demo@example.com') {
        try {
          const mockData = await mockApiService.login(credentials);
          await SecureStore.setItemAsync('authToken', String(mockData.token));
          console.log('Using mock authentication for development');
          return mockData;
        } catch (mockError) {
          console.log('Mock authentication also failed:', mockError);
        }
      }
      
      return rejectWithValue((error as Error).message || 'Network error occurred - unable to connect to backend server');
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }, { rejectWithValue }) => {
    try {
      console.log('📝 Register data:', { ...userData, password: '***' });
      
      const data = await apiClient.post(API_CONFIG.ENDPOINTS.REGISTER, userData);
      
      console.log('🔍 Raw backend response:', data);
      
      // Extract data from the backend response structure
      const responseData = data.data || data;
      const user = responseData.user;
      const token = responseData.token;
      
      console.log('✅ Registration successful:', { 
        userId: user?.id, 
        email: user?.email, 
        tokenType: typeof token,
        token: token ? String(token).substring(0, 20) + '...' : 'null'
      });
      
      // Store token securely - ensure it's a string
      if (token) {
        await SecureStore.setItemAsync('authToken', String(token));
      } else {
        throw new Error('No token received from server');
      }
      
      // Return in the expected format
      return {
        user: user,
        token: token
      };
    } catch (error) {
      console.log('🚨 Network error during registration:', error);
      return rejectWithValue((error as Error).message || 'Network error occurred');
    }
  }
);

export const googleAuth = createAsyncThunk(
  'auth/googleAuth',
  async (googleToken: string, { rejectWithValue }) => {
    try {
      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.GOOGLE_AUTH), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token: googleToken }),
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Google authentication failed');
      }

      const data = await response.json();
      
      // Store token securely
      await SecureStore.setItemAsync('authToken', String(data.token));
      
      return data;
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (profileData: Partial<User>, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: AuthState };
      const token = state.auth.token;

      let body: any;
      let headers: any = {
        'Authorization': `Bearer ${token}`,
      };

      // Check if we're uploading a profile picture
      if (profileData.profilePicture && profileData.profilePicture.startsWith('file://')) {
        // Create FormData for file upload
        const formData = new FormData();
        
        // Add the image file
        formData.append('profilePicture', {
          uri: profileData.profilePicture,
          type: 'image/jpeg',
          name: 'profile.jpg',
        } as any);

        // Add other profile data
        Object.keys(profileData).forEach(key => {
          if (key !== 'profilePicture' && profileData[key as keyof typeof profileData] !== undefined) {
            formData.append(key, String(profileData[key as keyof typeof profileData]));
          }
        });

        body = formData;
        headers['Content-Type'] = 'multipart/form-data';
      } else {
        // Regular JSON update
        headers['Content-Type'] = 'application/json';
        body = JSON.stringify(profileData);
      }

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.PROFILE), {
        method: 'PUT',
        headers,
        body,
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Profile update failed');
      }

      return await response.json();
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const updateFCMToken = createAsyncThunk(
  'auth/updateFCMToken',
  async (fcmToken: string, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: AuthState };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.FCM_TOKEN), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ fcmToken }),
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'FCM token update failed');
      }

      return fcmToken;
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const loadStoredAuth = createAsyncThunk(
  'auth/loadStoredAuth',
  async (_, { rejectWithValue }) => {
    try {
      const token = await SecureStore.getItemAsync('authToken');
      
      if (!token) {
        return rejectWithValue('No stored token found');
      }

      // Check if we have cached user data to avoid unnecessary network requests
      const cachedUserData = await SecureStore.getItemAsync('userData');
      
      // For now, trust the stored token and use cached data if available
      // This prevents excessive network requests and rate limiting
      if (cachedUserData) {
        try {
          const user = JSON.parse(cachedUserData);
          console.log('📱 Using cached user data to avoid rate limiting');
          return { user, token };
        } catch (parseError) {
          console.log('⚠️ Failed to parse cached user data');
        }
      }

      // In development, if we have a token but no cached data, create a minimal user object
      // to avoid hitting rate limits during development
      if (__DEV__) {
        console.log('🔧 Development mode: Creating minimal user data to avoid rate limiting');
        const minimalUser = {
          id: 1,
          email: 'dev@example.com',
          firstName: 'Dev',
          lastName: 'User',
          role: 'user' as const,
          isVerified: false,
          averageRating: 0,
          totalRatings: 0,
        };
        
        // Cache this minimal data for future use
        await SecureStore.setItemAsync('userData', JSON.stringify(minimalUser));
        
        return { user: minimalUser, token };
      }

      // Only validate token with network request if we don't have cached data
      // and add rate limiting protection
      try {
        console.log('🔍 Validating token with backend (no cached data available)');
        const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.PROFILE), {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (response.status === 429) {
          // Rate limited - assume token is valid for now to prevent spam
          console.log('⚠️ Rate limited - assuming token is valid');
          return rejectWithValue('Rate limited - will retry later');
        }

        if (!response.ok) {
          // Token is invalid, remove it
          await SecureStore.deleteItemAsync('authToken');
          await SecureStore.deleteItemAsync('userData');
          return rejectWithValue('Invalid token');
        }

        const user = await response.json();
        
        // Cache the user data to avoid future network requests
        await SecureStore.setItemAsync('userData', JSON.stringify(user));
        
        return { user, token };
      } catch (networkError) {
        console.log('🚨 Network error during token validation:', networkError);
        // Don't spam requests on network errors - assume token is valid for now
        return rejectWithValue('Network error - will retry later');
      }
    } catch (error) {
      return rejectWithValue('Failed to load stored authentication');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      // Remove token and cached data from secure storage
      SecureStore.deleteItemAsync('authToken');
      SecureStore.deleteItemAsync('userData');
    },
    clearError: (state) => {
      state.error = null;
    },
    updateUserProfile: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
    // Fix loading state after persistence rehydration
    clearLoadingState: (state) => {
      if (state.isAuthenticated && state.user && state.token) {
        state.isLoading = false;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
      })
      // Register
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
      })
      // Google Auth
      .addCase(googleAuth.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(googleAuth.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(googleAuth.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
      })
      // Update Profile
      .addCase(updateProfile.fulfilled, (state, action) => {
        if (state.user) {
          state.user = { ...state.user, ...action.payload };
        }
      })
      // Update FCM Token
      .addCase(updateFCMToken.fulfilled, (state, action) => {
        if (state.user) {
          state.user.fcmToken = action.payload;
        }
      })
      // Load Stored Auth
      .addCase(loadStoredAuth.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(loadStoredAuth.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loadStoredAuth.rejected, (state) => {
        state.isLoading = false;
        state.isAuthenticated = false;
      });
  },
});

export const { logout, clearError, updateUserProfile, clearLoadingState } = authSlice.actions;
export default authSlice.reducer;