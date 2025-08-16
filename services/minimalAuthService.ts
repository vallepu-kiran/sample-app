import * as SecureStore from 'expo-secure-store';
import { API_CONFIG, getApiUrl } from '@/constants/Config';
import { store } from '@/store';
import { setLoading, setAuthenticated, setUnauthenticated, setError } from '@/store/slices/minimalAuthSlice';

export class MinimalAuthService {
  private static hasInitialized = false;

  static async initialize() {
    if (this.hasInitialized) {
      console.log('🔄 Auth already initialized, skipping...');
      return;
    }

    this.hasInitialized = true;
    console.log('🔧 Initializing minimal auth service...');

    try {
      const token = await SecureStore.getItemAsync('authToken');
      
      if (!token) {
        console.log('📱 No stored token found');
        store.dispatch(setUnauthenticated());
        return;
      }

      // Create a simple user object for development
      const mockUser = {
        id: 1,
        email: 'vallepukiran2002@gmail.com',
        firstName: 'Kiran',
        lastName: 'Vallepu',
        role: 'user' as const,
        isVerified: false,
        averageRating: 0,
        totalRatings: 0,
      };

      console.log('✅ Using stored token for authentication');
      store.dispatch(setAuthenticated({ user: mockUser, token }));
    } catch (error) {
      console.log('❌ Auth initialization failed:', error);
      store.dispatch(setUnauthenticated());
    }
  }

  static async login(email: string, password: string) {
    console.log('📝 Attempting login...');
    store.dispatch(setLoading(true));

    try {
      const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.LOGIN), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        throw new Error('Login failed');
      }

      const data = await response.json();
      const user = data.data?.user || data.user;
      const token = data.data?.token || data.token;

      if (!user || !token) {
        throw new Error('Invalid response from server');
      }

      // Store token
      await SecureStore.setItemAsync('authToken', token);

      console.log('✅ Login successful');
      store.dispatch(setAuthenticated({ user, token }));
      return { success: true };
    } catch (error) {
      console.log('❌ Login failed:', error);
      store.dispatch(setError((error as Error).message));
      return { success: false, error: (error as Error).message };
    }
  }

  static async logout() {
    console.log('👋 Logging out...');
    try {
      await SecureStore.deleteItemAsync('authToken');
    } catch (error) {
      console.log('⚠️ Error clearing token:', error);
    }
    store.dispatch(setUnauthenticated());
  }

  static reset() {
    this.hasInitialized = false;
  }
}

export const minimalAuthService = MinimalAuthService;