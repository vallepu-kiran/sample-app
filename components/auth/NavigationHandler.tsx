import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { usePathname } from 'expo-router';
import { RootState } from '@/store';
import { authService } from '@/services/authService';

export const NavigationHandler = () => {
  const { isAuthenticated, isLoading, user } = useSelector((state: RootState) => state.auth);
  const pathname = usePathname();
  const lastState = useRef({ isAuthenticated, isLoading, pathname });
  const hasHandledNavigation = useRef(false);

  useEffect(() => {
    // Only handle navigation when not loading and state has actually changed
    const currentState = { isAuthenticated, isLoading, pathname };
    
    // Skip if state hasn't changed
    if (
      currentState.isAuthenticated === lastState.current.isAuthenticated &&
      currentState.isLoading === lastState.current.isLoading &&
      currentState.pathname === lastState.current.pathname
    ) {
      return;
    }

    lastState.current = currentState;

    // Only handle navigation when not loading and not already handled
    if (!isLoading && !hasHandledNavigation.current) {
      authService.handleNavigation();
      hasHandledNavigation.current = true;
    }
  }, [isAuthenticated, isLoading, user, pathname]);

  return null; // This is a logic-only component
};