import React from 'react';
import { View, ViewStyle } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withRepeat, 
  withTiming,
  interpolateColor,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, BorderRadius, Shadows } from '@/constants/Theme';

interface GlowCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  glowColor?: string;
  intensity?: 'low' | 'medium' | 'high';
  animated?: boolean;
}

export const GlowCard: React.FC<GlowCardProps> = ({
  children,
  style,
  glowColor,
  intensity = 'medium',
  animated = true,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const glowProgress = useSharedValue(0);
  
  React.useEffect(() => {
    if (animated) {
      glowProgress.value = withRepeat(
        withTiming(1, { duration: 2000 }),
        -1,
        true
      );
    }
  }, [animated]);

  const getGlowIntensity = () => {
    switch (intensity) {
      case 'low':
        return 0.3;
      case 'high':
        return 0.8;
      default:
        return 0.5;
    }
  };

  const baseGlowColor = glowColor || colors.primary;
  const glowIntensity = getGlowIntensity();

  const animatedGlowStyle = useAnimatedStyle(() => {
    const opacity = animated 
      ? 0.2 + (glowProgress.value * glowIntensity)
      : glowIntensity;
      
    return {
      opacity,
      shadowColor: baseGlowColor,
      shadowOffset: { width: 0, height: 0 },
      shadowRadius: 20,
      shadowOpacity: opacity,
    };
  });

  const animatedBorderStyle = useAnimatedStyle(() => {
    if (!animated) return {};
    
    const borderOpacity = 0.3 + (glowProgress.value * 0.4);
    
    return {
      borderColor: `${baseGlowColor}${Math.round(borderOpacity * 255).toString(16).padStart(2, '0')}`,
    };
  });

  return (
    <Animated.View
      style={[
        {
          borderRadius: BorderRadius.lg,
          backgroundColor: colors.card,
          borderWidth: 1,
          borderColor: `${baseGlowColor}40`,
          // Apply base shadow properties but let animatedGlowStyle override opacity and other properties
          shadowColor: Shadows.lg.shadowColor,
          shadowOffset: Shadows.lg.shadowOffset,
          shadowRadius: Shadows.lg.shadowRadius,
          elevation: Shadows.lg.elevation,
        },
        animatedGlowStyle,
        animatedBorderStyle,
        style,
      ]}
    >
      {/* Glow effect background */}
      <View
        style={{
          position: 'absolute',
          top: -2,
          left: -2,
          right: -2,
          bottom: -2,
          borderRadius: BorderRadius.lg + 2,
          opacity: 0.1,
        }}
      >
        <LinearGradient
          colors={[
            `${baseGlowColor}00`,
            `${baseGlowColor}40`,
            `${baseGlowColor}00`,
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            flex: 1,
            borderRadius: BorderRadius.lg + 2,
          }}
        />
      </View>
      
      {/* Content */}
      <View style={{ position: 'relative', zIndex: 1 }}>
        {children}
      </View>
    </Animated.View>
  );
};