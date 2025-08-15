import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UIState {
  theme: 'light' | 'dark' | 'auto';
  isLoading: boolean;
  loadingMessage: string;
  activeModal: string | null;
  modalData: any;
  showTabBar: boolean;
  keyboardHeight: number;
  networkStatus: 'online' | 'offline';
  lastRefresh: number;
  refreshing: {
    events: boolean;
    notifications: boolean;
    profile: boolean;
  };
}

const initialState: UIState = {
  theme: 'auto',
  isLoading: false,
  loadingMessage: '',
  activeModal: null,
  modalData: null,
  showTabBar: true,
  keyboardHeight: 0,
  networkStatus: 'online',
  lastRefresh: Date.now(),
  refreshing: {
    events: false,
    notifications: false,
    profile: false,
  },
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<'light' | 'dark' | 'auto'>) => {
      state.theme = action.payload;
    },
    setLoading: (state, action: PayloadAction<{ isLoading: boolean; message?: string }>) => {
      state.isLoading = action.payload.isLoading;
      state.loadingMessage = action.payload.message || '';
    },
    showModal: (state, action: PayloadAction<{ modalType: string; data?: any }>) => {
      state.activeModal = action.payload.modalType;
      state.modalData = action.payload.data || null;
    },
    hideModal: (state) => {
      state.activeModal = null;
      state.modalData = null;
    },
    setTabBarVisibility: (state, action: PayloadAction<boolean>) => {
      state.showTabBar = action.payload;
    },
    setKeyboardHeight: (state, action: PayloadAction<number>) => {
      state.keyboardHeight = action.payload;
    },
    setNetworkStatus: (state, action: PayloadAction<'online' | 'offline'>) => {
      state.networkStatus = action.payload;
    },
    setLastRefresh: (state) => {
      state.lastRefresh = Date.now();
    },
    setRefreshing: (state, action: PayloadAction<{ screen: keyof UIState['refreshing']; isRefreshing: boolean }>) => {
      const { screen, isRefreshing } = action.payload;
      state.refreshing[screen] = isRefreshing;
    },
    resetUI: (state) => {
      state.isLoading = false;
      state.loadingMessage = '';
      state.activeModal = null;
      state.modalData = null;
      state.keyboardHeight = 0;
      state.refreshing = {
        events: false,
        notifications: false,
        profile: false,
      };
    },
  },
});

export const {
  setTheme,
  setLoading,
  showModal,
  hideModal,
  setTabBarVisibility,
  setKeyboardHeight,
  setNetworkStatus,
  setLastRefresh,
  setRefreshing,
  resetUI,
} = uiSlice.actions;

export default uiSlice.reducer;