import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { router, usePathname } from 'expo-router';
import { AppDispatch, RootState } from '@/store';
import { loadStoredAuth, clearLoadingState } from '@/store/slices/authSlice';

// Global singleton to prevent multiple auth managers
let authManagerInstance: any = null;
let hasGlobalAuthLoaded = false;
let isAuthLoading = false;

export function useAuthManager() {
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, isLoading, user } = useSelector((state: RootState) => state.auth);
  const pathname = usePathname();
  const hasLoadedAuth = useRef(false);
  const lastAuthState = useRef({ isAuthenticated, isLoading, pathname });
  const instanceId = useRef(Math.random().toString(36).substr(2, 9));

  // Singleton pattern - only one auth manager should be active
  useEffect(() => {
    if (authManagerInstance && authManagerInstance !== instanceId.current) {
      // Another instance is already managing auth, this one should be passive
      return;
    }
    
    authManagerInstance = instanceId.current;
    console.log(`🔐 AuthManager ${instanceId.current}: Taking control of authentication`);

    // Cleanup function to release control
    return () => {
      if (authManagerInstance === instanceId.current) {
        authManagerInstance = null;
      }
    };
  }, []);

  useEffect(() => {
    // Only the active auth manager should handle auth logic
    if (authManagerInstance !== instanceId.current) {
      return;
    }

    // If we're already authenticated from persistence but stuck in loading state, clear it
    if (isAuthenticated && isLoading && user && !hasLoadedAuth.current) {
      console.log(`🔧 AuthManager ${instanceId.current}: Clearing stuck loading state`);
      dispatch(clearLoadingState());
      hasLoadedAuth.current = true;
      hasGlobalAuthLoaded = true;
      return;
    }
    
    // If we're already authenticated from persistence, don't call loadStoredAuth
    if (isAuthenticated && !isLoading && !hasLoadedAuth.current) {
      console.log(`✅ AuthManager ${instanceId.current}: Already authenticated from persistence`);
      hasLoadedAuth.current = true;
      hasGlobalAuthLoaded = true;
      return;
    }
    
    // Load stored authentication only once globally
    if (!hasLoadedAuth.current && !isAuthLoading && !hasGlobalAuthLoaded && !isAuthenticated && !isLoading) {
      isAuthLoading = true;
      hasGlobalAuthLoaded = true;
      console.log(`🔄 AuthManager ${instanceId.current}: Loading stored authentication...`);
      dispatch(loadStoredAuth()).finally(() => {
        isAuthLoading = false;
      });
      hasLoadedAuth.current = true;
    }
  }, [dispatch, isAuthenticated, isLoading, user]);

  useEffect(() => {
    // Only the active auth manager should handle navigation
    if (authManagerInstance !== instanceId.current) {
      return;
    }

    // Only navigate if auth state actually changed
    const currentState = { isAuthenticated, isLoading, pathname };
    const lastState = lastAuthState.current;
    
    if (
      currentState.isAuthenticated === lastState.isAuthenticated &&
      currentState.isLoading === lastState.isLoading &&
      currentState.pathname === lastState.pathname
    ) {
      return; // No change, skip navigation
    }
    
    lastAuthState.current = currentState;
    
    // Handle authentication routing
    const isAuthRoute = pathname?.startsWith('/auth');
    
    if (!isLoading) {
      if (isAuthenticated && user) {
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
  }, [isAuthenticated, isLoading, user, pathname]);

  return {
    isAuthenticated,
    isLoading,
    user,
    isActiveManager: authManagerInstance === instanceId.current
  };
}