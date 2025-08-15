import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming } from 'react-native-reanimated';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Typography, BorderRadius, Spacing } from '@/constants/Theme';

interface StatusBadgeProps {
  status: 'online' | 'offline' | 'away' | 'busy' | 'active' | 'inactive' | 'live' | 'upcoming' | 'completed' | 'cancelled';
  text?: string;
  size?: 'small' | 'medium' | 'large';
  animated?: boolean;
  style?: ViewStyle;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  text,
  size = 'medium',
  animated = false,
  style,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const pulseScale = useSharedValue(1);

  React.useEffect(() => {
    if (animated && (status === 'live' || status === 'online' || status === 'active')) {
      pulseScale.value = withRepeat(
        withTiming(1.2, { duration: 1000 }),
        -1,
        true
      );
    }
  }, [animated, status]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const getStatusConfig = () => {
    switch (status) {
      case 'online':
      case 'active':
      case 'live':
        return {
          color: colors.success,
          icon: 'fiber-manual-record' as keyof typeof MaterialIcons.glyphMap,
          text: text || (status === 'live' ? 'Live' : status === 'online' ? 'Online' : 'Active'),
        };
      case 'away':
        return {
          color: colors.warning,
          icon: 'schedule' as keyof typeof MaterialIcons.glyphMap,
          text: text || 'Away',
        };
      case 'busy':
        return {
          color: colors.error,
          icon: 'do-not-disturb' as keyof typeof MaterialIcons.glyphMap,
          text: text || 'Busy',
        };
      case 'offline':
      case 'inactive':
        return {
          color: colors.textMuted,
          icon: 'fiber-manual-record' as keyof typeof MaterialIcons.glyphMap,
          text: text || (status === 'offline' ? 'Offline' : 'Inactive'),
        };
      case 'upcoming':
        return {
          color: colors.primary,
          icon: 'event' as keyof typeof MaterialIcons.glyphMap,
          text: text || 'Upcoming',
        };
      case 'completed':
        return {
          color: colors.success,
          icon: 'check-circle' as keyof typeof MaterialIcons.glyphMap,
          text: text || 'Completed',
        };
      case 'cancelled':
        return {
          color: colors.error,
          icon: 'cancel' as keyof typeof MaterialIcons.glyphMap,
          text: text || 'Cancelled',
        };
      default:
        return {
          color: colors.textSecondary,
          icon: 'help' as keyof typeof MaterialIcons.glyphMap,
          text: text || status,
        };
    }
  };

  const getSizeConfig = () => {
    switch (size) {
      case 'small':
        return { iconSize: 12, fontSize: Typography.fontSize.xs, padding: Spacing.xs };
      case 'large':
        return { iconSize: 18, fontSize: Typography.fontSize.md, padding: Spacing.md };
      default:
        return { iconSize: 14, fontSize: Typography.fontSize.sm, padding: Spacing.sm };
    }
  };

  const statusConfig = getStatusConfig();
  const sizeConfig = getSizeConfig();

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: statusConfig.color + '15',
          borderColor: statusConfig.color + '40',
          paddingHorizontal: sizeConfig.padding,
          paddingVertical: sizeConfig.padding * 0.7,
        },
        animated ? animatedStyle : undefined,
        style,
      ]}
    >
      <MaterialIcons
        name={statusConfig.icon}
        size={sizeConfig.iconSize}
        color={statusConfig.color}
        style={styles.icon}
      />
      {statusConfig.text && (
        <Text
          style={[
            styles.text,
            {
              color: statusConfig.color,
              fontSize: sizeConfig.fontSize,
            }
          ]}
        >
          {statusConfig.text}
        </Text>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  icon: {
    marginRight: 4,
  },
  text: {
    fontWeight: Typography.fontWeight.medium,
    textTransform: 'capitalize',
  },
});