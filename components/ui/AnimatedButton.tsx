import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  withTiming,
  runOnJS,
  interpolate
} from 'react-native-reanimated';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '@/constants/Theme';

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);

interface AnimatedButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  textStyle?: TextStyle | TextStyle[];
  animationType?: 'scale' | 'bounce' | 'pulse' | 'slide';
}

export const AnimatedButton: React.FC<AnimatedButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  icon,
  style,
  textStyle,
  animationType = 'scale',
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const translateY = useSharedValue(0);

  const handlePressIn = () => {
    switch (animationType) {
      case 'scale':
        scale.value = withSpring(0.95, { damping: 15, stiffness: 150 });
        break;
      case 'bounce':
        scale.value = withSpring(0.9, { damping: 8, stiffness: 200 });
        break;
      case 'pulse':
        opacity.value = withTiming(0.7, { duration: 100 });
        break;
      case 'slide':
        translateY.value = withSpring(2, { damping: 15, stiffness: 150 });
        break;
    }
  };

  const handlePressOut = () => {
    const callback = () => {
      if (!disabled && !loading) {
        onPress();
      }
    };

    switch (animationType) {
      case 'scale':
        scale.value = withSpring(1, { damping: 15, stiffness: 150 }, () => {
          runOnJS(callback)();
        });
        break;
      case 'bounce':
        scale.value = withSpring(1.05, { damping: 8, stiffness: 200 }, () => {
          scale.value = withSpring(1, { damping: 12, stiffness: 180 }, () => {
            runOnJS(callback)();
          });
        });
        break;
      case 'pulse':
        opacity.value = withTiming(1, { duration: 100 }, () => {
          runOnJS(callback)();
        });
        break;
      case 'slide':
        translateY.value = withSpring(0, { damping: 15, stiffness: 150 }, () => {
          runOnJS(callback)();
        });
        break;
    }
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: scale.value },
        { translateY: translateY.value }
      ],
      opacity: disabled ? 0.5 : opacity.value,
    };
  });

  const getButtonStyle = () => {
    const baseStyle = [styles.button, styles[size]];
    
    switch (variant) {
      case 'primary':
        return [...baseStyle, { 
          backgroundColor: colors.primary,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 2,
        }];
      case 'secondary':
        return [...baseStyle, { 
          backgroundColor: colors.secondary,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.05,
          shadowRadius: 2,
          elevation: 1,
        }];
      case 'outline':
        return [...baseStyle, { 
          backgroundColor: 'transparent', 
          borderWidth: 2, 
          borderColor: colors.primary 
        }];
      case 'ghost':
        return [...baseStyle, { backgroundColor: 'transparent' }];
      case 'danger':
        return [...baseStyle, { 
          backgroundColor: colors.error,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 2,
        }];
      default:
        return [...baseStyle, { 
          backgroundColor: colors.primary,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 2,
        }];
    }
  };

  const getTextStyle = () => {
    const baseTextStyle = [styles.text, styles[`${size}Text`]];
    
    switch (variant) {
      case 'primary':
      case 'secondary':
      case 'danger':
        return [...baseTextStyle, { color: colors.white }];
      case 'outline':
        return [...baseTextStyle, { color: colors.primary }];
      case 'ghost':
        return [...baseTextStyle, { color: colors.text }];
      default:
        return [...baseTextStyle, { color: colors.white }];
    }
  };

  return (
    <AnimatedTouchableOpacity
      style={[getButtonStyle(), animatedStyle, style]}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      activeOpacity={1}
    >
      {icon && <Animated.View style={styles.icon}>{icon}</Animated.View>}
      <Text style={[getTextStyle(), textStyle]}>
        {loading ? 'Loading...' : title}
      </Text>
    </AnimatedTouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.lg,
  },
  small: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minHeight: 36,
  },
  medium: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    minHeight: 48,
  },
  large: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
    minHeight: 56,
  },
  text: {
    fontWeight: Typography.fontWeight.semibold,
    textAlign: 'center',
  },
  smallText: {
    fontSize: Typography.fontSize.sm,
  },
  mediumText: {
    fontSize: Typography.fontSize.md,
  },
  largeText: {
    fontSize: Typography.fontSize.lg,
  },
  icon: {
    marginRight: Spacing.sm,
  },
});