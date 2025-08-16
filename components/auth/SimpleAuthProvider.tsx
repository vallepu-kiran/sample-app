import React, { useEffect, memo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { router, usePathname } from 'expo-router';
import { AppDispatch, RootState } from '@/store';
import { checkStoredAuth } from '@/store/slices/simpleAuthSlice';
import { SimpleLoadingSpinner } from '@/components/ui/SimpleLoadingSpinner';

interface SimpleAuthProviderProps {
  children: React.ReactNode;
}

let hasInitialized = false;

const SimpleAuthProvider: React.FC<SimpleAuthProviderProps> = ({ children }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, isLoading } = useSelector((state: RootState) => state.auth);
  const pathname = usePathname();

  // Check stored authentication once on app start
  useEffect(() => {
    if (!hasInitialized) {
      hasInitialized = true;
      // TODO: implement checkStoredAuth for minimal auth
      console.log('SimpleAuthProvider: Would check stored auth here');
    }
  }, [dispatch]);

  // Handle navigation based on auth state
  useEffect(() => {
    // Only navigate if not currently loading
    if (!isLoading) {
      const isAuthRoute = pathname?.startsWith('/auth');
      
      if (isAuthenticated) {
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
  }, [isAuthenticated, isLoading, pathname]);

  // Show loading spinner while loading
  if (isLoading) {
    return <SimpleLoadingSpinner />;
  }

  return <>{children}</>;
};

export default memo(SimpleAuthProvider);