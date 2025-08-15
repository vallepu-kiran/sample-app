import { useColorScheme as useNativeColorScheme } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

export function useColorScheme() {
  const systemColorScheme = useNativeColorScheme();
  
  try {
    const { theme } = useSelector((state: RootState) => state.ui);
    
    if (theme === 'auto') {
      return systemColorScheme;
    }
    
    return theme;
  } catch (error) {
    // Redux store not available yet, fallback to system theme
    return systemColorScheme;
  }
}
