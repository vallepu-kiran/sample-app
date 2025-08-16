import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { getApiUrl, API_CONFIG } from '@/constants/Config';

export interface Review {
  id: number;
  eventId: number;
  userId: number;
  hostId: number;
  eventRating: number;
  hostRating: number;
  eventComment?: string;
  hostComment?: string;
  isAnonymous: boolean;
  createdAt: string;
  updatedAt: string;
  user: {
    id: number;
    firstName: string;
    lastName: string;
    profilePicture?: string;
    isVerified: boolean;
  };
  event: {
    id: number;
    title: string;
    images?: string[];
  };
}

export interface ReviewStats {
  eventId: number;
  hostId: number;
  eventAverageRating: number;
  hostAverageRating: number;
  totalEventReviews: number;
  totalHostReviews: number;
  ratingDistribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}

interface ReviewState {
  reviews: Review[];
  reviewsByEvent: { [eventId: number]: Review[] };
  reviewsByUser: { [userId: number]: Review[] };
  reviewStats: { [eventId: number]: ReviewStats };
  userReview: Review | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: ReviewState = {
  reviews: [],
  reviewsByEvent: {},
  reviewsByUser: {},
  reviewStats: {},
  userReview: null,
  isLoading: false,
  error: null,
};

// Async thunks
export const fetchEventReviews = createAsyncThunk(
  'reviews/fetchEventReviews',
  async (eventId: number, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.EVENT_REVIEWS(eventId)), {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to fetch reviews');
      }

      const data = await response.json();
      return { eventId, reviews: data.reviews, stats: data.stats };
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const fetchUserReviews = createAsyncThunk(
  'reviews/fetchUserReviews',
  async (userId: number, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.USER_REVIEWS(userId)), {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to fetch user reviews');
      }

      const data = await response.json();
      return { userId, reviews: data.reviews };
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const submitReview = createAsyncThunk(
  'reviews/submitReview',
  async (
    reviewData: {
      eventId: number;
      hostId: number;
      eventRating: number;
      hostRating: number;
      eventComment?: string;
      hostComment?: string;
      isAnonymous?: boolean;
    },
    { getState, rejectWithValue }
  ) => {
    try {
      const state = getState() as { auth: { token: string; user: any } };
      const token = state.auth.token;
      const user = state.auth.user;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.SUBMIT_REVIEW), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(reviewData),
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to submit review');
      }

      const review = await response.json();
      
      // Add user info to the review
      return {
        ...review,
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          profilePicture: user.profilePicture,
          isVerified: user.isVerified,
        },
      };
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const updateReview = createAsyncThunk(
  'reviews/updateReview',
  async (
    {
      reviewId,
      updates,
    }: {
      reviewId: number;
      updates: {
        eventRating?: number;
        hostRating?: number;
        eventComment?: string;
        hostComment?: string;
        isAnonymous?: boolean;
      };
    },
    { getState, rejectWithValue }
  ) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.UPDATE_REVIEW(reviewId)), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to update review');
      }

      return await response.json();
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const deleteReview = createAsyncThunk(
  'reviews/deleteReview',
  async (reviewId: number, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.DELETE_REVIEW(reviewId)), {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to delete review');
      }

      return reviewId;
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const checkUserReview = createAsyncThunk(
  'reviews/checkUserReview',
  async (eventId: number, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.USER_EVENT_REVIEW(eventId)), {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          return null; // No review found
        }
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to check user review');
      }

      return await response.json();
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

const reviewSlice = createSlice({
  name: 'reviews',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    
    clearUserReview: (state) => {
      state.userReview = null;
    },
    
    updateReviewInList: (state, action: PayloadAction<Review>) => {
      const review = action.payload;
      const eventId = review.eventId;
      
      // Update in reviews by event
      if (state.reviewsByEvent[eventId]) {
        const index = state.reviewsByEvent[eventId].findIndex(r => r.id === review.id);
        if (index !== -1) {
          state.reviewsByEvent[eventId][index] = review;
        }
      }
      
      // Update in main reviews array
      const mainIndex = state.reviews.findIndex(r => r.id === review.id);
      if (mainIndex !== -1) {
        state.reviews[mainIndex] = review;
      }
    },
    
    removeReviewFromList: (state, action: PayloadAction<{ reviewId: number; eventId: number }>) => {
      const { reviewId, eventId } = action.payload;
      
      // Remove from reviews by event
      if (state.reviewsByEvent[eventId]) {
        state.reviewsByEvent[eventId] = state.reviewsByEvent[eventId].filter(r => r.id !== reviewId);
      }
      
      // Remove from main reviews array
      state.reviews = state.reviews.filter(r => r.id !== reviewId);
      
      // Clear user review if it's the one being deleted
      if (state.userReview?.id === reviewId) {
        state.userReview = null;
      }
    },
  },
  
  extraReducers: (builder) => {
    builder
      // Fetch Event Reviews
      .addCase(fetchEventReviews.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchEventReviews.fulfilled, (state, action) => {
        state.isLoading = false;
        const { eventId, reviews, stats } = action.payload;
        
        state.reviewsByEvent[eventId] = reviews;
        state.reviewStats[eventId] = stats;
        
        // Add to main reviews array
        reviews.forEach((review: Review) => {
          const existingIndex = state.reviews.findIndex(r => r.id === review.id);
          if (existingIndex === -1) {
            state.reviews.push(review);
          } else {
            state.reviews[existingIndex] = review;
          }
        });
      })
      .addCase(fetchEventReviews.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Fetch User Reviews
      .addCase(fetchUserReviews.fulfilled, (state, action) => {
        const { userId, reviews } = action.payload;
        state.reviewsByUser[userId] = reviews;
      })
      
      // Submit Review
      .addCase(submitReview.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(submitReview.fulfilled, (state, action) => {
        state.isLoading = false;
        const review = action.payload;
        
        // Add to main reviews array
        state.reviews.push(review);
        
        // Add to event reviews
        const eventId = review.eventId;
        if (!state.reviewsByEvent[eventId]) {
          state.reviewsByEvent[eventId] = [];
        }
        state.reviewsByEvent[eventId].push(review);
        
        // Set as user review
        state.userReview = review;
      })
      .addCase(submitReview.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Update Review
      .addCase(updateReview.fulfilled, (state, action) => {
        const updatedReview = action.payload;
        
        // Update in all relevant places
        reviewSlice.caseReducers.updateReviewInList(state, { 
          payload: updatedReview, 
          type: 'reviews/updateReviewInList' 
        });
        
        // Update user review if it's the one being updated
        if (state.userReview?.id === updatedReview.id) {
          state.userReview = updatedReview;
        }
      })
      
      // Delete Review
      .addCase(deleteReview.fulfilled, (state, action) => {
        const reviewId = action.payload;
        
        // Find the review to get eventId
        const review = state.reviews.find(r => r.id === reviewId);
        if (review) {
          reviewSlice.caseReducers.removeReviewFromList(state, {
            payload: { reviewId, eventId: review.eventId },
            type: 'reviews/removeReviewFromList'
          });
        }
      })
      
      // Check User Review
      .addCase(checkUserReview.fulfilled, (state, action) => {
        state.userReview = action.payload;
      });
  },
});

export const {
  clearError,
  clearUserReview,
  updateReviewInList,
  removeReviewFromList,
} = reviewSlice.actions;

export default reviewSlice.reducer;