import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { getApiUrl, API_CONFIG } from '@/constants/Config';

export interface UserBadge {
  id: number;
  type: 'verified' | 'host_expert' | 'community_leader' | 'early_adopter' | 'super_attendee';
  name: string;
  description: string;
  icon: string;
  color: string;
  earnedAt: string;
}

export interface SocialUser {
  id: number;
  firstName: string;
  lastName: string;
  username?: string;
  profilePicture?: string;
  bio?: string;
  location?: string;
  isVerified: boolean;
  badges: UserBadge[];
  followersCount: number;
  followingCount: number;
  eventsHosted: number;
  eventsAttended: number;
  totalRating: number;
  joinedAt: string;
}

export interface Follow {
  id: number;
  followerId: number;
  followingId: number;
  createdAt: string;
  follower: SocialUser;
  following: SocialUser;
}

interface SocialState {
  currentUser: SocialUser | null;
  followers: Follow[];
  following: Follow[];
  suggestedUsers: SocialUser[];
  userProfile: SocialUser | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: SocialState = {
  currentUser: null,
  followers: [],
  following: [],
  suggestedUsers: [],
  userProfile: null,
  isLoading: false,
  error: null,
};

// Async thunks
export const fetchUserProfile = createAsyncThunk(
  'social/fetchUserProfile',
  async (userId: number, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.USER_PROFILE(userId)), {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to fetch user profile');
      }

      return await response.json();
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const updateUserProfile = createAsyncThunk(
  'social/updateUserProfile',
  async (profileData: Partial<SocialUser>, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.UPDATE_PROFILE), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(profileData),
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to update profile');
      }

      return await response.json();
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const followUser = createAsyncThunk(
  'social/followUser',
  async (userId: number, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.FOLLOW_USER(userId)), {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to follow user');
      }

      return await response.json();
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const unfollowUser = createAsyncThunk(
  'social/unfollowUser',
  async (userId: number, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.UNFOLLOW_USER(userId)), {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to unfollow user');
      }

      return userId;
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const fetchFollowers = createAsyncThunk(
  'social/fetchFollowers',
  async (userId: number | undefined, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string; user: any } };
      const token = state.auth.token;
      const targetUserId = userId || state.auth.user.id;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.USER_FOLLOWERS(targetUserId)), {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to fetch followers');
      }

      return await response.json();
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const fetchFollowing = createAsyncThunk(
  'social/fetchFollowing',
  async (userId: number | undefined, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string; user: any } };
      const token = state.auth.token;
      const targetUserId = userId || state.auth.user.id;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.USER_FOLLOWING(targetUserId)), {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to fetch following');
      }

      return await response.json();
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const fetchSuggestedUsers = createAsyncThunk(
  'social/fetchSuggestedUsers',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.SUGGESTED_USERS), {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to fetch suggested users');
      }

      return await response.json();
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const shareEvent = createAsyncThunk(
  'social/shareEvent',
  async ({ eventId, message }: { eventId: number; message?: string }, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.SHARE_EVENT), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ eventId, message }),
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to share event');
      }

      return await response.json();
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const requestVerification = createAsyncThunk(
  'social/requestVerification',
  async (verificationData: { type: string; documents: string[] }, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.REQUEST_VERIFICATION), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(verificationData),
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to request verification');
      }

      return await response.json();
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

const socialSlice = createSlice({
  name: 'social',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    
    clearUserProfile: (state) => {
      state.userProfile = null;
    },
    
    updateFollowStatus: (state, action: PayloadAction<{ userId: number; isFollowing: boolean }>) => {
      const { userId, isFollowing } = action.payload;
      
      if (state.userProfile && state.userProfile.id === userId) {
        if (isFollowing) {
          state.userProfile.followersCount += 1;
        } else {
          state.userProfile.followersCount = Math.max(0, state.userProfile.followersCount - 1);
        }
      }
      
      if (state.currentUser) {
        if (isFollowing) {
          state.currentUser.followingCount += 1;
        } else {
          state.currentUser.followingCount = Math.max(0, state.currentUser.followingCount - 1);
        }
      }
    },
    
    addBadge: (state, action: PayloadAction<UserBadge>) => {
      if (state.currentUser) {
        const existingBadge = state.currentUser.badges.find(b => b.id === action.payload.id);
        if (!existingBadge) {
          state.currentUser.badges.push(action.payload);
        }
      }
    },
  },
  
  extraReducers: (builder) => {
    builder
      // Fetch User Profile
      .addCase(fetchUserProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.userProfile = action.payload;
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Update User Profile
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.currentUser = action.payload;
        if (state.userProfile && state.userProfile.id === action.payload.id) {
          state.userProfile = action.payload;
        }
      })
      
      // Follow User
      .addCase(followUser.fulfilled, (state, action) => {
        const follow = action.payload;
        state.following.push(follow);
        socialSlice.caseReducers.updateFollowStatus(state, {
          payload: { userId: follow.followingId, isFollowing: true },
          type: 'social/updateFollowStatus'
        });
      })
      
      // Unfollow User
      .addCase(unfollowUser.fulfilled, (state, action) => {
        const userId = action.payload;
        state.following = state.following.filter(f => f.followingId !== userId);
        socialSlice.caseReducers.updateFollowStatus(state, {
          payload: { userId, isFollowing: false },
          type: 'social/updateFollowStatus'
        });
      })
      
      // Fetch Followers
      .addCase(fetchFollowers.fulfilled, (state, action) => {
        state.followers = action.payload;
      })
      
      // Fetch Following
      .addCase(fetchFollowing.fulfilled, (state, action) => {
        state.following = action.payload;
      })
      
      // Fetch Suggested Users
      .addCase(fetchSuggestedUsers.fulfilled, (state, action) => {
        state.suggestedUsers = action.payload;
      });
  },
});

export const {
  clearError,
  clearUserProfile,
  updateFollowStatus,
  addBadge,
} = socialSlice.actions;

export default socialSlice.reducer;