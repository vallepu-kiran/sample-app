import React from 'react';
import { TouchableOpacity, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  runOnJS,
} from 'react-native-reanimated';
import { MaterialIcons } from '@expo/vector-icons';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Shadows, BorderRadius } from '@/constants/Theme';

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);

interface FloatingActionButtonProps {
  onPress: () => void;
  icon?: keyof typeof MaterialIcons.glyphMap;
  size?: 'small' | 'medium' | 'large';
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger';
  style?: ViewStyle;
  disabled?: boolean;
}

export const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({
  onPress,
  icon = 'add',
  size = 'medium',
  variant = 'primary',
  style,
  disabled = false,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const scale = useSharedValue(1);
  const rotation = useSharedValue(0);

  const handlePressIn = () => {
    scale.value = withSpring(0.9, { damping: 15, stiffness: 200 });
    rotation.value = withTiming(45, { duration: 200 });
  };

  const handlePressOut = () => {
    const callback = () => {
      if (!disabled) {
        onPress();
      }
    };

    scale.value = withSpring(1, { damping: 15, stiffness: 200 }, () => {
      runOnJS(callback)();
    });
    rotation.value = withTiming(0, { duration: 200 });
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: scale.value },
        { rotate: `${rotation.value}deg` }
      ],
      opacity: disabled ? 0.5 : 1,
    };
  });

  const getSizeConfig = () => {
    switch (size) {
      case 'small':
        return { size: 48, iconSize: 20 };
      case 'large':
        return { size: 72, iconSize: 32 };
      default:
        return { size: 56, iconSize: 24 };
    }
  };

  const getVariantColor = () => {
    switch (variant) {
      case 'secondary':
        return colors.secondary;
      case 'success':
        return colors.success;
      case 'warning':
        return colors.warning;
      case 'danger':
        return colors.error;
      default:
        return colors.primary;
    }
  };

  const { size: buttonSize, iconSize } = getSizeConfig();
  const backgroundColor = getVariantColor();

  return (
    <AnimatedTouchableOpacity
      style={[
        {
          width: buttonSize,
          height: buttonSize,
          borderRadius: buttonSize / 2,
          backgroundColor,
          alignItems: 'center',
          justifyContent: 'center',
          position: 'absolute',
          bottom: 24,
          right: 24,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.2,
          shadowRadius: 16,
          elevation: 8,
        },
        animatedStyle,
        style,
      ]}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      activeOpacity={1}
    >
      <MaterialIcons 
        name={icon} 
        size={iconSize} 
        color={colors.white} 
      />
    </AnimatedTouchableOpacity>
  );
};