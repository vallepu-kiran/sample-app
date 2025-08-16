import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import { Platform } from 'react-native';

// Platform-specific storage
let storage: any;
if (Platform.OS === 'web') {
  // Use localStorage for web
  storage = {
    getItem: (key: string) => {
      try {
        return Promise.resolve(localStorage.getItem(key));
      } catch {
        return Promise.resolve(null);
      }
    },
    setItem: (key: string, value: string) => {
      try {
        localStorage.setItem(key, value);
        return Promise.resolve();
      } catch {
        return Promise.resolve();
      }
    },
    removeItem: (key: string) => {
      try {
        localStorage.removeItem(key);
        return Promise.resolve();
      } catch {
        return Promise.resolve();
      }
    },
  };
} else {
  // Use AsyncStorage for native
  const AsyncStorage = require('@react-native-async-storage/async-storage').default;
  storage = AsyncStorage;
}

import minimalAuthSlice from './slices/minimalAuthSlice';
import eventSlice from './slices/eventSlice';
import chatSlice from './slices/chatSlice';
import notificationSlice from './slices/notificationSlice';
import uiSlice from './slices/uiSlice';
import reviewSlice from './slices/reviewSlice';
import socialSlice from './slices/socialSlice';

const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['auth', 'ui'], // Only persist auth and ui state
};

const rootReducer = combineReducers({
  auth: minimalAuthSlice,
  events: eventSlice,
  chat: chatSlice,
  notifications: notificationSlice,
  ui: uiSlice,
  reviews: reviewSlice,
  social: socialSlice,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) => {
    const middleware = getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
      immutableCheck: {
        warnAfter: 128, // Warn if immutability check takes longer than 128ms
      },
    });

    // Add performance middleware in development
    // if (__DEV__) {
    //   const {
    //     performanceMiddleware,
    //     createStateSizeMiddleware,
    //     createActionFrequencyMiddleware,
    //   } = require('./middleware/performanceMiddleware');
    //   
    //   return middleware.concat(
    //     performanceMiddleware,
    //     createStateSizeMiddleware(10 * 1024 * 1024), // 10MB limit
    //     createActionFrequencyMiddleware(1000, 50) // Max 50 actions per second
    //   );
    // }

    return middleware;
  },
  devTools: __DEV__ && {
    maxAge: 50, // Limit the amount of actions stored in dev tools
    serialize: {
      options: {
        undefined: true,
        function: true,
      },
    },
  },
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;