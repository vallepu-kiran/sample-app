import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, BorderRadius, Shadows } from '@/constants/Theme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  padding?: keyof typeof Spacing;
  shadow?: boolean;
  elevated?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  style,
  padding = 'md',
  shadow = true,
  elevated = false,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const getCardStyle = (): ViewStyle => ({
    backgroundColor: elevated ? colors.surface : colors.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing[padding],
    ...(shadow ? (elevated ? Shadows.lg : Shadows.md) : {}),
  });

  return (
    <View style={[getCardStyle(), style]}>
      {children}
    </View>
  );
};