import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { router, usePathname } from 'expo-router';
import { AppDispatch, RootState } from '@/store';
import { loadStoredAuth } from '@/store/slices/authSlice';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, isLoading, user } = useSelector((state: RootState) => state.auth);
  const pathname = usePathname();

  useEffect(() => {
    // Load stored authentication on app start
    dispatch(loadStoredAuth());
  }, [dispatch]);

  useEffect(() => {
    // Handle authentication routing
    const isAuthRoute = pathname?.startsWith('/auth');
    
    if (!isLoading) {
      if (isAuthenticated && user) {
        // User is authenticated, redirect to main app if on auth routes
        if (isAuthRoute) {
          console.log('🔀 AuthProvider: Redirecting authenticated user to main app');
          router.replace('/(tabs)');
        }
      } else {
        // User is not authenticated, redirect to login if not on auth routes
        if (!isAuthRoute) {
          console.log('🔀 AuthProvider: Redirecting unauthenticated user to login');
          router.replace('/auth/login');
        }
      }
    }
  }, [isAuthenticated, isLoading, user, pathname]);

  // Show loading spinner while checking authentication
  if (isLoading) {
    return <LoadingSpinner />;
  }

  return <>{children}</>;
};