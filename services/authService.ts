import { store } from '@/store';
import { loadStoredAuth, clearLoadingState } from '@/store/slices/authSlice';
import { router } from 'expo-router';

class AuthService {
  private static instance: AuthService;
  private hasInitialized = false;
  private isInitializing = false;
  private initPromise: Promise<void> | null = null;

  private constructor() {}

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  async initialize(): Promise<void> {
    // If already initialized, return immediately
    if (this.hasInitialized) {
      return;
    }

    // If already initializing, return the existing promise
    if (this.initPromise) {
      return this.initPromise;
    }

    // Create and store the initialization promise
    this.initPromise = (async () => {
      this.isInitializing = true;
      console.log('🔐 AuthService: Initializing authentication...');

      try {
        const state = store.getState().auth;
        
        // If already authenticated from persistence but stuck in loading, clear it
        if (state.isAuthenticated && state.isLoading && state.user) {
          console.log('🔧 AuthService: Clearing stuck loading state');
          store.dispatch(clearLoadingState());
          this.hasInitialized = true;
          return;
        }

        // If already authenticated, no need to load
        if (state.isAuthenticated && !state.isLoading) {
          console.log('✅ AuthService: Already authenticated from persistence');
          this.hasInitialized = true;
          return;
        }

        // Only load stored auth if not authenticated
        if (!state.isAuthenticated && !state.isLoading) {
          console.log('🔄 AuthService: Loading stored authentication...');
          await store.dispatch(loadStoredAuth());
        }

        this.hasInitialized = true;
      } catch (error) {
        console.error('❌ AuthService: Initialization failed:', error);
      } finally {
        this.isInitializing = false;
        this.initPromise = null; // Clear the promise after completion
      }
    })();

    return this.initPromise;
  }

  handleNavigation(): void {
    const state = store.getState().auth;
    const pathname = '/' // TODO: Get actual pathname when available
    
    if (state.isLoading) {
      return; // Don't navigate while loading
    }

    const isAuthRoute = pathname.startsWith('/auth');

    if (state.isAuthenticated && state.user) {
      // User is authenticated, redirect to main app if on auth routes
      if (isAuthRoute) {
        router.replace('/(tabs)');
      }
    } else {
      // User is not authenticated, redirect to login if not on auth routes
      if (!isAuthRoute) {
        router.replace('/auth');
      }
    }
  }

  reset(): void {
    this.hasInitialized = false;
    this.isInitializing = false;
  }
}

export const authService = AuthService.getInstance();