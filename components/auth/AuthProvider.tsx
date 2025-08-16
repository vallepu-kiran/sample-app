import React, { useEffect, memo } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { authService } from '@/services/authService';
import { SimpleLoadingSpinner } from '@/components/ui/SimpleLoadingSpinner';

interface AuthProviderProps {
  children: React.ReactNode;
}

const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const { isLoading } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    // Initialize auth service once
    authService.initialize();
  }, []);

  // Show loading spinner while checking authentication
  if (isLoading) {
    return <SimpleLoadingSpinner />;
  }

  return <>{children}</>;
};

// Memoize to prevent unnecessary re-renders
export { AuthProvider };
export default memo(AuthProvider);