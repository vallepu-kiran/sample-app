import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { getApiUrl, API_CONFIG } from '@/constants/Config';

export interface Message {
  id: number;
  message: string;
  senderId: number;
  senderName: string;
  senderAvatar?: string;
  eventId: number;
  timestamp: string;
  messageType?: 'text' | 'image' | 'system';
  isEdited?: boolean;
  sender?: {
    id: number;
    firstName: string;
    lastName: string;
    profilePicture?: string;
    isVerified: boolean;
  };
}

interface ChatState {
  messages: Message[];
  messagesByEvent: { [eventId: number]: Message[] };
  currentEventId: number | null;
  isLoading: boolean;
  error: string | null;
  typingUsers: { [eventId: number]: number[] };
  isConnected: boolean;
}

const initialState: ChatState = {
  messages: [],
  messagesByEvent: {},
  currentEventId: null,
  isLoading: false,
  error: null,
  typingUsers: {},
  isConnected: true, // Set to true for now since we don't have real-time websocket
};

// Async thunks
export const fetchMessages = createAsyncThunk(
  'chat/fetchMessages',
  async (eventId: number, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.GET_MESSAGES(eventId)), {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        console.log('❌ Fetch Messages API Error:', { 
          status: response.status, 
          statusText: response.statusText, 
          error 
        });
        return rejectWithValue(error.message || error.error || 'Failed to fetch messages');
      }

      const data = await response.json();
      return { eventId, messages: data.messages };
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const sendMessage = createAsyncThunk(
  'chat/sendMessage',
  async ({ eventId, message }: { eventId: number; message: string }, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string; user: any } };
      const token = state.auth.token;
      const user = state.auth.user;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.SEND_MESSAGE(eventId)), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ message }),
      });

      if (!response.ok) {
        const error = await response.json();
        console.log('❌ Send Message API Error:', { 
          status: response.status, 
          statusText: response.statusText, 
          error 
        });
        return rejectWithValue(error.message || error.error || 'Failed to send message');
      }

      const newMessage = await response.json();
      
      // Return message in our expected format
      return {
        id: newMessage.id || Date.now(),
        message,
        senderId: user?.id || 0,
        senderName: `${user?.firstName} ${user?.lastName}` || 'You',
        senderAvatar: user?.profilePicture,
        eventId,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const markMessagesAsRead = createAsyncThunk(
  'chat/markMessagesAsRead',
  async (eventId: number, { getState, rejectWithValue }) => {
    try {
      // For now, just return success - implement when backend supports it
      return { eventId };
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const editMessage = createAsyncThunk(
  'chat/editMessage',
  async ({ messageId, content }: { messageId: number; content: string }, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.EDIT_MESSAGE(messageId)), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ content }),
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to edit message');
      }

      return await response.json();
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

export const deleteMessage = createAsyncThunk(
  'chat/deleteMessage',
  async (messageId: number, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { auth: { token: string } };
      const token = state.auth.token;

      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.DELETE_MESSAGE(messageId)), {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        return rejectWithValue(error.message || 'Failed to delete message');
      }

      return messageId;
    } catch (error) {
      return rejectWithValue('Network error occurred');
    }
  }
);

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setCurrentEventId: (state, action: PayloadAction<number | null>) => {
      state.currentEventId = action.payload;
    },
    addMessage: (state, action: PayloadAction<Message>) => {
      const message = action.payload;
      
      // Add to main messages array
      state.messages.push(message);
      
      // Also add to event-specific array for easy filtering
      const eventId = message.eventId;
      if (!state.messagesByEvent[eventId]) {
        state.messagesByEvent[eventId] = [];
      }
      
      // Check if message already exists (avoid duplicates)
      const existingMessage = state.messagesByEvent[eventId].find(m => m.id === message.id);
      if (!existingMessage) {
        state.messagesByEvent[eventId].push(message);
        // Sort messages by timestamp
        state.messagesByEvent[eventId].sort((a, b) => 
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        );
      }
    },
    updateMessage: (state, action: PayloadAction<Message>) => {
      const message = action.payload;
      const eventId = message.eventId;
      
      if (state.messagesByEvent[eventId]) {
        const messageIndex = state.messagesByEvent[eventId].findIndex(m => m.id === message.id);
        if (messageIndex !== -1) {
          state.messagesByEvent[eventId][messageIndex] = message;
        }
      }
    },
    removeMessage: (state, action: PayloadAction<{ messageId: number; eventId: number }>) => {
      const { messageId, eventId } = action.payload;
      
      if (state.messagesByEvent[eventId]) {
        state.messagesByEvent[eventId] = state.messagesByEvent[eventId].filter(m => m.id !== messageId);
      }
    },
    setTypingUsers: (state, action: PayloadAction<{ eventId: number; userIds: number[] }>) => {
      const { eventId, userIds } = action.payload;
      state.typingUsers[eventId] = userIds;
    },
    addTypingUser: (state, action: PayloadAction<{ eventId: number; userId: number }>) => {
      const { eventId, userId } = action.payload;
      
      if (!state.typingUsers[eventId]) {
        state.typingUsers[eventId] = [];
      }
      
      if (!state.typingUsers[eventId].includes(userId)) {
        state.typingUsers[eventId].push(userId);
      }
    },
    removeTypingUser: (state, action: PayloadAction<{ eventId: number; userId: number }>) => {
      const { eventId, userId } = action.payload;
      
      if (state.typingUsers[eventId]) {
        state.typingUsers[eventId] = state.typingUsers[eventId].filter(id => id !== userId);
      }
    },
    setConnectionStatus: (state, action: PayloadAction<boolean>) => {
      state.isConnected = action.payload;
    },
    clearMessages: (state, action: PayloadAction<number>) => {
      const eventId = action.payload;
      delete state.messagesByEvent[eventId];
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Messages
      .addCase(fetchMessages.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.isLoading = false;
        const { messages } = action.payload;
        
        // Add all messages to main array
        state.messages = [...state.messages, ...messages];
        
        // Group by eventId
        messages.forEach((message: Message) => {
          const eventId = message.eventId;
          if (!state.messagesByEvent[eventId]) {
            state.messagesByEvent[eventId] = [];
          }
          
          // Check if message already exists
          const existingMessage = state.messagesByEvent[eventId].find(m => m.id === message.id);
          if (!existingMessage) {
            state.messagesByEvent[eventId].push(message);
          }
        });
        
        // Sort all event messages by timestamp
        Object.keys(state.messagesByEvent).forEach(eventId => {
          state.messagesByEvent[parseInt(eventId)].sort((a, b) => 
            new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
          );
        });
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Send Message
      .addCase(sendMessage.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.isLoading = false;
        const message = action.payload;
        
        // Add message to main array
        state.messages.push(message);
        
        // Add to event-specific array
        const eventId = message.eventId;
        if (!state.messagesByEvent[eventId]) {
          state.messagesByEvent[eventId] = [];
        }
        state.messagesByEvent[eventId].push(message);
        
        // Sort messages by timestamp
        state.messagesByEvent[eventId].sort((a, b) => 
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        );
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Mark Messages as Read
      .addCase(markMessagesAsRead.fulfilled, (state, action) => {
        // Implementation when backend supports read status
      })
      // Edit Message
      .addCase(editMessage.fulfilled, (state, action) => {
        const message = action.payload;
        const eventId = message.eventId;
        
        if (state.messagesByEvent[eventId]) {
          const messageIndex = state.messagesByEvent[eventId].findIndex(m => m.id === message.id);
          if (messageIndex !== -1) {
            state.messagesByEvent[eventId][messageIndex] = message;
          }
        }
      })
      // Delete Message
      .addCase(deleteMessage.fulfilled, (state, action) => {
        const messageId = action.payload;
        
        // Find and remove message from all event message arrays
        Object.keys(state.messagesByEvent).forEach(eventIdStr => {
          const eventId = parseInt(eventIdStr);
          state.messagesByEvent[eventId] = state.messagesByEvent[eventId].filter(m => m.id !== messageId);
        });
      });
  },
});

export const {
  setCurrentEventId,
  addMessage,
  updateMessage,
  removeMessage,
  setTypingUsers,
  addTypingUser,
  removeTypingUser,
  setConnectionStatus,
  clearMessages,
  clearError,
} = chatSlice.actions;

export default chatSlice.reducer;