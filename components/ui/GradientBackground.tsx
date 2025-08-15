import React from 'react';
import { View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Theme';

interface GradientBackgroundProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'primary' | 'secondary' | 'success' | 'surface';
}

export const GradientBackground: React.FC<GradientBackgroundProps> = ({
  children,
  style,
  variant = 'primary',
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const getGradientColors = (): string[] => {
    switch (variant) {
      case 'primary':
        return colorScheme === 'dark' 
          ? ['#6366F1', '#8B5CF6', '#EC4899']
          : ['#667eea', '#764ba2', '#f093fb'];
      case 'secondary':
        return colorScheme === 'dark'
          ? ['#F59E0B', '#EF4444', '#EC4899']
          : ['#ffecd2', '#fcb69f', '#ff8a80'];
      case 'success':
        return colorScheme === 'dark'
          ? ['#10B981', '#059669', '#047857']
          : ['#a8edea', '#fed6e3', '#d299c2'];
      case 'surface':
        return colorScheme === 'dark'
          ? [colors.surface, colors.background]
          : [colors.background, colors.surface];
      default:
        return [colors.primary, colors.secondary];
    }
  };

  return (
    <LinearGradient
      colors={getGradientColors() as any}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={style}
    >
      {children}
    </LinearGradient>
  );
};