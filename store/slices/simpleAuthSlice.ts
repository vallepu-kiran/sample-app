import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import * as SecureStore from 'expo-secure-store';
import { API_CONFIG, getApiUrl } from '@/constants/Config';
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

interface SimpleAuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  hasCheckedStorage: boolean; // New flag to track if we've checked storage
}

const initialState: SimpleAuthState = {
  user: null,
  token: null,
  isLoading: false,
  error: null,
  isAuthenticated: false,
  hasCheckedStorage: false,
};

// Global flag to prevent multiple storage checks
let isCheckingStorage = false;

// Check stored authentication ONCE on app start
export const checkStoredAuth = createAsyncThunk(
  'simpleAuth/checkStoredAuth',
  async (_, { getState, rejectWithValue }) => {
    const state = getState() as { simpleAuth: SimpleAuthState };
    
    // If already checked or currently checking, don't check again
    if (state.simpleAuth.hasCheckedStorage || isCheckingStorage) {
      return rejectWithValue('Already checked storage');
    }

    isCheckingStorage = true;
    console.log('🔍 Checking stored authentication (ONCE)...');

    try {
      const [token, cachedUserData] = await Promise.all([
        SecureStore.getItemAsync('authToken'),
        SecureStore.getItemAsync('userData')
      ]);

      if (!token) {
        console.log('❌ No stored token found');
        return rejectWithValue('No stored token');
      }

      if (cachedUserData) {
        try {
          const user = JSON.parse(cachedUserData);
          console.log('✅ Using cached authentication data');
          return { user, token };
        } catch (parseError) {
          console.log('⚠️ Failed to parse cached user data, will re-authenticate');
        }
      }

      // If no cached data, validate token with server
      console.log('🔄 Validating token with server...');
      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.PROFILE), {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (!response.ok) {
        await SecureStore.deleteItemAsync('authToken');
        await SecureStore.deleteItemAsync('userData');
        return rejectWithValue('Invalid token');
      }

      const user = await response.json();
      await SecureStore.setItemAsync('userData', JSON.stringify(user));
      
      console.log('✅ Token validated and user data cached');
      return { user, token };
    } catch (error) {
      console.log('❌ Storage check failed:', error);
      return rejectWithValue('Storage check failed');
    } finally {
      isCheckingStorage = false;
    }
  }
);

// Login user
export const loginUser = createAsyncThunk(
  'simpleAuth/login',
  async (credentials: { email: string; password: string }, { rejectWithValue }) => {
    try {
      console.log('📝 Logging in user...');
      const data = await apiClient.post(API_CONFIG.ENDPOINTS.LOGIN, credentials);
      
      const responseData = data.data || data;
      const user = responseData.user;
      const token = responseData.token;

      if (!user || !token) {
        throw new Error('Invalid response from server');
      }

      // Store token and user data
      await Promise.all([
        SecureStore.setItemAsync('authToken', String(token)),
        SecureStore.setItemAsync('userData', JSON.stringify(user))
      ]);

      console.log('✅ Login successful');
      return { user, token };
    } catch (error) {
      console.log('❌ Login failed:', error);
      return rejectWithValue((error as Error).message);
    }
  }
);

const simpleAuthSlice = createSlice({
  name: 'simpleAuth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      state.hasCheckedStorage = false;
      
      // Clear stored data
      SecureStore.deleteItemAsync('authToken');
      SecureStore.deleteItemAsync('userData');
      
      // Reset global flag
      isCheckingStorage = false;
      
      console.log('👋 User logged out');
    },
    clearError: (state) => {
      state.error = null;
    },
    setStorageChecked: (state) => {
      state.hasCheckedStorage = true;
    },
  },
  extraReducers: (builder) => {
    builder
      // Check stored auth
      .addCase(checkStoredAuth.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(checkStoredAuth.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.hasCheckedStorage = true;
        state.error = null;
      })
      .addCase(checkStoredAuth.rejected, (state) => {
        state.isLoading = false;
        state.isAuthenticated = false;
        state.hasCheckedStorage = true;
        state.user = null;
        state.token = null;
      })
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
        state.hasCheckedStorage = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
      });
  },
});

export const { logout, clearError, setStorageChecked } = simpleAuthSlice.actions;
export default simpleAuthSlice.reducer;