import { useColorScheme as useNativeColorScheme } from 'react-native';
import { useSelector } from 'react-redux';
import { useMemo } from 'react';
import { RootState } from '@/store';

export function useColorScheme() {
  const systemColorScheme = useNativeColorScheme();
  
  // Memoize the selector to prevent unnecessary re-renders
  const theme = useSelector((state: RootState) => {
    try {
      return state.ui?.theme || 'auto';
    } catch (error) {
      return 'auto';
    }
  });
  
  // Memoize the final theme value
  return useMemo(() => {
    if (theme === 'auto') {
      return systemColorScheme;
    }
    return theme;
  }, [theme, systemColorScheme]);
}
