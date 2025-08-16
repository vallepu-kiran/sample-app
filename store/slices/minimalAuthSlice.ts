import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: 'user' | 'moderator' | 'admin';
  isVerified: boolean;
  averageRating: number;
  totalRatings: number;
  bio?: string;
  interests?: string[];
  location?: string;
  badges?: string[];
  followersCount?: number;
  followingCount?: number;
  eventsHosted?: number;
  eventsAttended?: number;
  createdAt?: string;
  profilePicture?: string;
}

interface MinimalAuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: MinimalAuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

const minimalAuthSlice = createSlice({
  name: 'minimalAuth',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
      if (action.payload) {
        state.error = null;
      }
    },
    setAuthenticated: (state, action: PayloadAction<{ user: User; token: string }>) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      state.isLoading = false;
      state.error = null;
      console.log('✅ User authenticated successfully');
    },
    setUnauthenticated: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.error = null;
      console.log('👋 User logged out');
    },
    setError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.isLoading = false;
      console.log('❌ Auth error:', action.payload);
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const { 
  setLoading, 
  setAuthenticated, 
  setUnauthenticated, 
  setError, 
  clearError 
} = minimalAuthSlice.actions;

// Create alias for logout to match existing usage
export const logout = setUnauthenticated;

export default minimalAuthSlice.reducer;