import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { router, usePathname } from 'expo-router';
import { RootState } from '@/store';
import { minimalAuthService } from '@/services/minimalAuthService';
import { SimpleLoadingSpinner } from '@/components/ui/SimpleLoadingSpinner';

interface MinimalAuthProviderProps {
  children: React.ReactNode;
}

export const MinimalAuthProvider: React.FC<MinimalAuthProviderProps> = ({ children }) => {
  const { isAuthenticated, isLoading } = useSelector((state: RootState) => state.auth);
  const pathname = usePathname();
  const [hasInitialized, setHasInitialized] = useState(false);

  // Initialize auth once
  useEffect(() => {
    const initAuth = async () => {
      console.log('🚀 Starting auth initialization...');
      await minimalAuthService.initialize();
      setHasInitialized(true);
      console.log('✅ Auth initialization complete');
    };

    initAuth();
  }, []);

  // Handle navigation
  useEffect(() => {
    if (!hasInitialized || isLoading) {
      return;
    }

    const isAuthRoute = pathname?.startsWith('/auth');
    const isMainApp = pathname?.startsWith('/(tabs)') || pathname === '/';
    
    console.log(`🧭 Navigation check: authenticated=${isAuthenticated}, route=${pathname}`);

    if (isAuthenticated) {
      if (isAuthRoute || pathname === '/') {
        console.log('➡️ Redirecting authenticated user to main app');
        router.replace('/(tabs)');
      }
    } else {
      if (!isAuthRoute) {
        console.log('➡️ Redirecting unauthenticated user to auth');
        router.replace('/auth');
      }
    }
  }, [isAuthenticated, hasInitialized, isLoading, pathname]);

  // Show loading while initializing or during auth operations
  if (!hasInitialized || isLoading) {
    return <SimpleLoadingSpinner />;
  }

  return <>{children}</>;
};