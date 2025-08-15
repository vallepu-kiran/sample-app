import React from 'react';
import { View, ViewStyle, Pressable } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring,
  withTiming,
  interpolate,
  Extrapolate,
  SlideInDown,
  SlideInUp,
  FadeIn,
  FadeInLeft,
  FadeInRight
} from 'react-native-reanimated';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, BorderRadius, Shadows, Spacing } from '@/constants/Theme';

interface AnimatedCardProps {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  variant?: 'default' | 'elevated' | 'outlined' | 'filled';
  pressable?: boolean;
  onPress?: () => void;
  animationType?: 'fadeIn' | 'slideUp' | 'slideDown' | 'slideLeft' | 'slideRight';
  delay?: number;
  hover?: boolean;
}

export const AnimatedCard: React.FC<AnimatedCardProps> = ({
  children,
  style,
  variant = 'default',
  pressable = false,
  onPress,
  animationType = 'fadeIn',
  delay = 0,
  hover = true,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const scale = useSharedValue(1);
  const shadowOpacity = useSharedValue(0.1);

  const handlePressIn = () => {
    if (pressable && hover) {
      scale.value = withSpring(0.98, { damping: 15, stiffness: 150 });
      shadowOpacity.value = withTiming(0.2, { duration: 150 });
    }
  };

  const handlePressOut = () => {
    if (pressable) {
      scale.value = withSpring(1, { damping: 15, stiffness: 150 });
      shadowOpacity.value = withTiming(0.1, { duration: 150 });
      if (onPress) {
        onPress();
      }
    }
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const shadowAnimatedStyle = useAnimatedStyle(() => {
    return {
      shadowOpacity: shadowOpacity.value,
    };
  });

  const getCardStyle = () => {
    const baseStyle = {
      borderRadius: BorderRadius.lg,
      padding: Spacing.lg,
    };

    switch (variant) {
      case 'elevated':
        return {
          ...baseStyle,
          backgroundColor: colors.card,
          shadowColor: Shadows.lg.shadowColor,
          shadowOffset: Shadows.lg.shadowOffset,
          shadowRadius: Shadows.lg.shadowRadius,
          elevation: Shadows.lg.elevation,
          // shadowOpacity will be handled by shadowAnimatedStyle
        };
      case 'outlined':
        return {
          ...baseStyle,
          backgroundColor: colors.card,
          borderWidth: 1,
          borderColor: colors.border,
        };
      case 'filled':
        return {
          ...baseStyle,
          backgroundColor: colors.surface,
        };
      default:
        return {
          ...baseStyle,
          backgroundColor: colors.card,
          shadowColor: Shadows.md.shadowColor,
          shadowOffset: Shadows.md.shadowOffset,
          shadowRadius: Shadows.md.shadowRadius,
          elevation: Shadows.md.elevation,
          // shadowOpacity will be handled by shadowAnimatedStyle
        };
    }
  };

  const getEnteringAnimation = () => {
    const duration = 800;
    const springConfig = { damping: 15, stiffness: 100 };

    switch (animationType) {
      case 'slideUp':
        return SlideInUp.delay(delay).duration(duration);
      case 'slideDown':
        return SlideInDown.delay(delay).duration(duration);
      case 'slideLeft':
        return FadeInLeft.delay(delay).duration(duration);
      case 'slideRight':
        return FadeInRight.delay(delay).duration(duration);
      default:
        return FadeIn.delay(delay).duration(duration);
    }
  };

  if (pressable) {
    return (
      <Animated.View
        style={[getCardStyle(), animatedStyle, shadowAnimatedStyle, style]}
        entering={getEnteringAnimation()}
      >
        <Pressable
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={{ flex: 1 }}
        >
          {children}
        </Pressable>
      </Animated.View>
    );
  }

  return (
    <Animated.View
      style={[getCardStyle(), animatedStyle, shadowAnimatedStyle, style]}
      entering={getEnteringAnimation()}
    >
      {children}
    </Animated.View>
  );
};