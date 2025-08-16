import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { mockApiService } from '@/services/mockApi';
import { getApiUrl, API_CONFIG, DEV_CONFIG } from '@/constants/Config';

export interface Event {
  id: number;
  title: string;
  description: string;
  location: string;
  latitude?: number;
  longitude?: number;
  date: string;
  startDateTime: string;
  endDateTime: string;
  maxAttendees?: number;
  currentAttendees: number;
  tags?: string[];
  images?: string[];
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  isPrivate: boolean;
  requiresApproval: boolean;
  averageRating: number;
  totalRatings: number;
  likes: number;
  creatorId: number;
  creator?: {
    id: number;
    firstName: string;
    lastName: string;
    profilePicture?: string;
    isVerified: boolean;
    averageRating: number;
    totalRatings: number;
  };
  isJoined?: boolean;
  isLiked?: boolean;
  joinStatus?: 'pending' | 'approved' | 'rejected' | 'joined';
}

interface EventFilters {
  tags?: string[];
  location?: string;
  startDate?: string;
  endDate?: string;
  status?: string;
  radius?: number;
  userLocation?: { latitude: number; longitude: number };
}

interface EventState {
  events: Event[];
  currentEvent: Event | null;
  userEvents: Event[];
  filters: EventFilters;
  isLoading: boolean;
  error: string | null;
  page: number;
  hasMore: boolean;
}

const initialState: EventState = {
  events: [],
  currentEvent: null,
  userEvents: [],
  filters: {},
  isLoading: false,
  error: null,
  page: 1,
  hasMore: true,
};

// Async thunks
export const fetchEvents = createAsyncThunk(
  'events/fetchEvents',
  async (filters: EventFilters & { page?: number; reset?: boolean }, { getState, rejectWithValue }) => {
    try {
      // Use mock API if enabled or if real API fails
      if (DEV_CONFIG.MOCK_API) {
        console.log('Using mock API for events');
        const mockData = await mockApiService.getEvents(filters);
        return { events: mockData.events, hasMore: mockData.hasMore, reset: filters.reset };
      }

      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const queryParams = new URLSearchParams();
      
      if (filters.tags?.length) queryParams.append('tags', filters.tags.join(','));
      if (filters.location) queryParams.append('location', filters.location);
      if (filters.startDate) queryParams.append('startDate', filters.startDate);
      if (filters.endDate) queryParams.append('endDate', filters.endDate);
      if (filters.status) queryParams.append('status', filters.status);
      if (filters.radius) queryParams.append('radius', filters.radius.toString());
      if (filters.userLocation) {
        queryParams.append('latitude', filters.userLocation.latitude.toString());
        queryParams.append('longitude', filters.userLocation.longitude.toString());
      }
      queryParams.append('page', (filters.page || 1).toString());
      queryParams.append('limit', '10');

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.EVENTS) + `?${queryParams.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to fetch events');
      }

      const data = await response.json();
      console.log('API Response:', data); // Debug log
      
      // Handle the actual API response structure
      const events = data.success ? data.data.events : data.events || [];
      const pagination = data.success ? data.data.pagination : data.pagination || {};
      const hasMore = pagination.page < pagination.pages;
      
      return { events, hasMore, reset: filters.reset };
    } catch (error) {
      console.log('Real API failed, trying mock API fallback...', error);
      
      // Fallback to mock API if real API fails
      try {
        const mockData = await mockApiService.getEvents(filters);
        console.log('Using mock API fallback');
        return { events: mockData.events, hasMore: mockData.hasMore, reset: filters.reset };
      } catch (mockError) {
        return rejectWithValue('Network error occurred and mock API failed');
      }
    }
  }
);

export const fetchEventById = createAsyncThunk(
  'events/fetchEventById',
  async (eventId: number, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.EVENT_BY_ID(eventId)), {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to fetch event');
      }

      return await response.json();
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const createEvent = createAsyncThunk(
  'events/createEvent',
  async (eventData: Omit<Event, 'id' | 'currentAttendees' | 'averageRating' | 'totalRatings' | 'likes' | 'creatorId'>, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.EVENTS), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(eventData),
      });

      if (!response.ok) {
        const error = await response.json();
        console.log('❌ API Error Response:', { 
          status: response.status, 
          statusText: response.statusText, 
          error 
        });
        return rejectWithValue(error.message || error.error || 'Failed to create event');
      }

      const data = await response.json();
      console.log('Create Event Response:', data); // Debug log
      
      // Handle the actual API response structure  
      return data.success ? data.data.event : data;
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const updateEvent = createAsyncThunk(
  'events/updateEvent',
  async ({ eventId, eventData }: { eventId: number; eventData: Partial<Event> }, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.EVENT_BY_ID(eventId)), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(eventData),
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to update event');
      }

      return await response.json();
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const joinEvent = createAsyncThunk(
  'events/joinEvent',
  async (eventId: number, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.JOIN_EVENT(eventId)), {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        console.log('❌ Join Event API Error:', { 
          status: response.status, 
          statusText: response.statusText, 
          error 
        });
        return rejectWithValue(error.message || error.error || 'Failed to join event');
      }

      return { eventId, joinStatus: 'joined' };
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const leaveEvent = createAsyncThunk(
  'events/leaveEvent',
  async (eventId: number, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.LEAVE_EVENT(eventId)), {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to leave event');
      }

      return eventId;
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const likeEvent = createAsyncThunk(
  'events/likeEvent',
  async (eventId: number, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.LIKE_EVENT(eventId)), {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to like event');
      }

      const data = await response.json();
      return { eventId, isLiked: data.isLiked, likes: data.likes };
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

const eventSlice = createSlice({
  name: 'events',
  initialState,
  reducers: {
    clearEvents: (state) => {
      state.events = [];
      state.page = 1;
      state.hasMore = true;
    },
    setFilters: (state, action: PayloadAction<EventFilters>) => {
      state.filters = action.payload;
      state.page = 1;
      state.hasMore = true;
    },
    clearError: (state) => {
      state.error = null;
    },
    updateEventInList: (state, action: PayloadAction<{ eventId: number; updates: Partial<Event> }>) => {
      const { eventId, updates } = action.payload;
      const eventIndex = state.events.findIndex(event => event.id === eventId);
      if (eventIndex !== -1) {
        state.events[eventIndex] = { ...state.events[eventIndex], ...updates };
      }
      if (state.currentEvent?.id === eventId) {
        state.currentEvent = { ...state.currentEvent, ...updates };
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Events
      .addCase(fetchEvents.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchEvents.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload.reset) {
          state.events = action.payload.events;
          state.page = 1;
        } else {
          state.events.push(...action.payload.events);
          state.page += 1;
        }
        state.hasMore = action.payload.hasMore;
      })
      .addCase(fetchEvents.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch Event by ID
      .addCase(fetchEventById.fulfilled, (state, action) => {
        state.currentEvent = action.payload;
      })
      // Create Event
      .addCase(createEvent.fulfilled, (state, action) => {
        state.events.unshift(action.payload);
      })
      // Update Event
      .addCase(updateEvent.fulfilled, (state, action) => {
        const eventIndex = state.events.findIndex(event => event.id === action.payload.id);
        if (eventIndex !== -1) {
          state.events[eventIndex] = action.payload;
        }
        if (state.currentEvent?.id === action.payload.id) {
          state.currentEvent = action.payload;
        }
      })
      // Join Event
      .addCase(joinEvent.fulfilled, (state, action) => {
        const { eventId } = action.payload;
        const eventIndex = state.events.findIndex(event => event.id === eventId);
        if (eventIndex !== -1) {
          state.events[eventIndex].isJoined = true;
          state.events[eventIndex].currentAttendees += 1;
        }
        if (state.currentEvent?.id === eventId) {
          state.currentEvent.isJoined = true;
          state.currentEvent.currentAttendees += 1;
        }
      })
      // Leave Event
      .addCase(leaveEvent.fulfilled, (state, action) => {
        const eventId = action.payload;
        const eventIndex = state.events.findIndex(event => event.id === eventId);
        if (eventIndex !== -1) {
          state.events[eventIndex].isJoined = false;
          state.events[eventIndex].currentAttendees -= 1;
        }
        if (state.currentEvent?.id === eventId) {
          state.currentEvent.isJoined = false;
          state.currentEvent.currentAttendees -= 1;
        }
      })
      // Like Event
      .addCase(likeEvent.fulfilled, (state, action) => {
        const { eventId, isLiked, likes } = action.payload;
        const eventIndex = state.events.findIndex(event => event.id === eventId);
        if (eventIndex !== -1) {
          state.events[eventIndex].isLiked = isLiked;
          state.events[eventIndex].likes = likes;
        }
        if (state.currentEvent?.id === eventId) {
          state.currentEvent.isLiked = isLiked;
          state.currentEvent.likes = likes;
        }
      });
  },
});

export const { clearEvents, setFilters, clearError, updateEventInList } = eventSlice.actions;
export default eventSlice.reducer;