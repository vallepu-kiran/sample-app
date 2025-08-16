import React, { useState } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { MaterialIcons } from '@expo/vector-icons';

import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, Typography, BorderRadius } from '@/constants/Theme';
import { AppDispatch, RootState } from '@/store';
import { followUser, unfollowUser } from '@/store/slices/socialSlice';

interface FollowButtonProps {
  userId: number;
  isFollowing: boolean;
  variant?: 'primary' | 'outline' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  showIcon?: boolean;
  style?: any;
  disabled?: boolean;
}

export const FollowButton: React.FC<FollowButtonProps> = ({
  userId,
  isFollowing,
  variant = 'primary',
  size = 'medium',
  showIcon = true,
  style,
  disabled = false,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [isLoading, setIsLoading] = useState(false);
  const scale = useSharedValue(1);

  // Don't show follow button for current user
  if (user?.id === userId) {
    return null;
  }

  const handlePress = async () => {
    if (isLoading || disabled) return;

    setIsLoading(true);
    scale.value = withSpring(0.95, {}, () => {
      scale.value = withSpring(1);
    });

    try {
      if (isFollowing) {
        await dispatch(unfollowUser(userId)).unwrap();
      } else {
        await dispatch(followUser(userId)).unwrap();
      }
    } catch (error) {
      Alert.alert(
        'Error',
        isFollowing ? 'Failed to unfollow user' : 'Failed to follow user'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const getButtonStyle = () => {
    const baseStyle = [styles.button, styles[size]];
    
    if (isFollowing) {
      switch (variant) {
        case 'primary':
          return [
            ...baseStyle,
            {
              backgroundColor: colors.success,
              borderColor: colors.success,
              borderWidth: 1,
            },
          ];
        case 'outline':
          return [
            ...baseStyle,
            {
              backgroundColor: 'transparent',
              borderColor: colors.success,
              borderWidth: 1,
            },
          ];
        case 'ghost':
          return [
            ...baseStyle,
            {
              backgroundColor: 'transparent',
              borderWidth: 0,
            },
          ];
      }
    } else {
      switch (variant) {
        case 'primary':
          return [
            ...baseStyle,
            {
              backgroundColor: colors.primary,
              borderColor: colors.primary,
              borderWidth: 1,
            },
          ];
        case 'outline':
          return [
            ...baseStyle,
            {
              backgroundColor: 'transparent',
              borderColor: colors.primary,
              borderWidth: 1,
            },
          ];
        case 'ghost':
          return [
            ...baseStyle,
            {
              backgroundColor: 'transparent',
              borderWidth: 0,
            },
          ];
      }
    }
  };

  const getTextStyle = () => {
    if (isFollowing) {
      switch (variant) {
        case 'primary':
          return { color: colors.white };
        case 'outline':
        case 'ghost':
          return { color: colors.success };
      }
    } else {
      switch (variant) {
        case 'primary':
          return { color: colors.white };
        case 'outline':
        case 'ghost':
          return { color: colors.primary };
      }
    }
  };

  const getIconName = () => {
    return isFollowing ? 'person-remove' : 'person-add';
  };

  const getButtonText = () => {
    if (isLoading) return '';
    return isFollowing ? 'Following' : 'Follow';
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[animatedStyle, style]}>
      <TouchableOpacity
        style={[getButtonStyle(), disabled && styles.disabled]}
        onPress={handlePress}
        disabled={isLoading || disabled}
        activeOpacity={0.8}
      >
        {isLoading ? (
          <ActivityIndicator
            size="small"
            color={variant === 'primary' ? colors.white : colors.primary}
          />
        ) : (
          <>
            {showIcon && (
              <MaterialIcons
                name={getIconName() as any}
                size={16}
                color={getTextStyle().color}
                style={styles.icon}
              />
            )}
            <Text style={[styles.text, getTextStyle(), styles[`${size}Text`]]}>
              {getButtonText()}
            </Text>
          </>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

interface FollowStatsProps {
  followersCount: number;
  followingCount: number;
  onFollowersPress?: () => void;
  onFollowingPress?: () => void;
}

export const FollowStats: React.FC<FollowStatsProps> = ({
  followersCount,
  followingCount,
  onFollowersPress,
  onFollowingPress,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const formatCount = (count: number) => {
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`;
    }
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  };

  return (
    <Animated.View style={styles.statsContainer}>
      <TouchableOpacity 
        style={styles.statItem}
        onPress={onFollowersPress}
        activeOpacity={0.7}
      >
        <Text style={[styles.statNumber, { color: colors.text }]}>
          {formatCount(followersCount)}
        </Text>
        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
          Followers
        </Text>
      </TouchableOpacity>
      
      <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
      
      <TouchableOpacity 
        style={styles.statItem}
        onPress={onFollowingPress}
        activeOpacity={0.7}
      >
        <Text style={[styles.statNumber, { color: colors.text }]}>
          {formatCount(followingCount)}
        </Text>
        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
          Following
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
  },
  small: {
    paddingVertical: Spacing.xs,
    minWidth: 80,
  },
  medium: {
    paddingVertical: Spacing.sm,
    minWidth: 100,
  },
  large: {
    paddingVertical: Spacing.md,
    minWidth: 120,
  },
  disabled: {
    opacity: 0.6,
  },
  icon: {
    marginRight: Spacing.xs,
  },
  text: {
    fontWeight: Typography.fontWeight.semibold,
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
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
  },
  statNumber: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    marginBottom: Spacing.xs,
  },
  statLabel: {
    fontSize: Typography.fontSize.sm,
  },
  statDivider: {
    width: 1,
    height: 40,
  },
});