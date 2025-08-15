import React from 'react';
import { View, ViewStyle, DimensionValue } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
  Easing,
} from 'react-native-reanimated';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, BorderRadius, Spacing } from '@/constants/Theme';

interface SkeletonLoaderProps {
  width?: DimensionValue;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  width = '100%',
  height = 20,
  borderRadius = BorderRadius.sm,
  style,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const shimmerValue = useSharedValue(0);

  React.useEffect(() => {
    shimmerValue.value = withRepeat(
      withTiming(1, {
        duration: 1500,
        easing: Easing.linear,
      }),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      shimmerValue.value,
      [0, 0.5, 1],
      [0.3, 0.7, 0.3]
    );

    return {
      opacity,
    };
  });

  return (
    <View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: colors.border,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      <Animated.View
        style={[
          {
            flex: 1,
            backgroundColor: colors.surface,
          },
          animatedStyle,
        ]}
      />
    </View>
  );
};

interface SkeletonCardProps {
  style?: ViewStyle;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({ style }) => {
  return (
    <View
      style={[
        {
          padding: Spacing.lg,
          borderRadius: BorderRadius.lg,
          backgroundColor: Colors.light.card,
        },
        style,
      ]}
    >
      <SkeletonLoader height={16} width="60%" style={{ marginBottom: Spacing.sm }} />
      <SkeletonLoader height={12} width="100%" style={{ marginBottom: Spacing.xs }} />
      <SkeletonLoader height={12} width="80%" style={{ marginBottom: Spacing.md }} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <SkeletonLoader height={14} width="40%" />
        <SkeletonLoader height={14} width="30%" />
      </View>
    </View>
  );
};