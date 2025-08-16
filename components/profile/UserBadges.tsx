import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { MaterialIcons } from '@expo/vector-icons';

import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, Typography, BorderRadius } from '@/constants/Theme';
import { UserBadge } from '@/store/slices/socialSlice';
import { AnimatedCard } from '@/components/ui/AnimatedCard';

interface BadgeItemProps {
  badge: UserBadge;
  onPress?: () => void;
  index: number;
}

const BadgeItem: React.FC<BadgeItemProps> = ({ badge, onPress, index }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const getBadgeColor = (type: string) => {
    switch (type) {
      case 'verified':
        return '#1DA1F2'; // Twitter blue
      case 'host_expert':
        return '#FF6B35'; // Orange
      case 'community_leader':
        return '#8B5CF6'; // Purple
      case 'early_adopter':
        return '#10B981'; // Green
      case 'super_attendee':
        return '#F59E0B'; // Amber
      default:
        return colors.primary;
    }
  };

  const getBadgeIcon = (type: string) => {
    switch (type) {
      case 'verified':
        return 'verified';
      case 'host_expert':
        return 'stars';
      case 'community_leader':
        return 'group';
      case 'early_adopter':
        return 'lightbulb';
      case 'super_attendee':
        return 'emoji-events';
      default:
        return 'badge';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <Animated.View entering={FadeInDown.delay(index * 100)}>
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        <AnimatedCard style={styles.badgeCard} variant="elevated">
          <View style={[styles.badgeIcon, { backgroundColor: getBadgeColor(badge.type) + '20' }]}>
            <MaterialIcons 
              name={getBadgeIcon(badge.type) as any} 
              size={24} 
              color={getBadgeColor(badge.type)} 
            />
          </View>
          
          <View style={styles.badgeContent}>
            <Text style={[styles.badgeName, { color: colors.text }]}>
              {badge.name}
            </Text>
            <Text style={[styles.badgeDescription, { color: colors.textSecondary }]}>
              {badge.description}
            </Text>
            <Text style={[styles.badgeDate, { color: colors.textMuted }]}>
              Earned {formatDate(badge.earnedAt)}
            </Text>
          </View>
        </AnimatedCard>
      </TouchableOpacity>
    </Animated.View>
  );
};

interface UserBadgesProps {
  badges: UserBadge[];
  isCurrentUser?: boolean;
  onBadgePress?: (badge: UserBadge) => void;
}

export const UserBadges: React.FC<UserBadgesProps> = ({
  badges,
  isCurrentUser = false,
  onBadgePress,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const renderBadge = (badge: UserBadge, index: number) => (
    <BadgeItem
      key={badge.id}
      badge={badge}
      onPress={() => onBadgePress?.(badge)}
      index={index}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <MaterialIcons name="badge" size={48} color={colors.textMuted} />
      <Text style={[styles.emptyTitle, { color: colors.text }]}>
        {isCurrentUser ? 'No Badges Yet' : 'No Badges'}
      </Text>
      <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
        {isCurrentUser 
          ? 'Participate in events and engage with the community to earn badges!'
          : 'This user hasn\'t earned any badges yet.'
        }
      </Text>
    </View>
  );

  if (!badges || badges.length === 0) {
    return renderEmptyState();
  }

  return (
    <View style={styles.container}>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {badges.map(renderBadge)}
      </ScrollView>
    </View>
  );
};

interface BadgeDisplayProps {
  badges: UserBadge[];
  maxVisible?: number;
  size?: 'small' | 'medium' | 'large';
  onPress?: () => void;
}

export const BadgeDisplay: React.FC<BadgeDisplayProps> = ({
  badges,
  maxVisible = 3,
  size = 'small',
  onPress,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const getBadgeColor = (type: string) => {
    switch (type) {
      case 'verified':
        return '#1DA1F2';
      case 'host_expert':
        return '#FF6B35';
      case 'community_leader':
        return '#8B5CF6';
      case 'early_adopter':
        return '#10B981';
      case 'super_attendee':
        return '#F59E0B';
      default:
        return colors.primary;
    }
  };

  const getBadgeIcon = (type: string) => {
    switch (type) {
      case 'verified':
        return 'verified';
      case 'host_expert':
        return 'stars';
      case 'community_leader':
        return 'group';
      case 'early_adopter':
        return 'lightbulb';
      case 'super_attendee':
        return 'emoji-events';
      default:
        return 'badge';
    }
  };

  const getIconSize = () => {
    switch (size) {
      case 'small':
        return 16;
      case 'medium':
        return 20;
      case 'large':
        return 24;
      default:
        return 16;
    }
  };

  const getContainerSize = () => {
    switch (size) {
      case 'small':
        return 28;
      case 'medium':
        return 32;
      case 'large':
        return 36;
      default:
        return 28;
    }
  };

  if (!badges || badges.length === 0) {
    return null;
  }

  const visibleBadges = badges.slice(0, maxVisible);
  const remainingCount = Math.max(0, badges.length - maxVisible);
  const containerSize = getContainerSize();

  return (
    <TouchableOpacity 
      style={styles.badgeDisplayContainer} 
      onPress={onPress}
      activeOpacity={0.8}
    >
      {visibleBadges.map((badge, index) => (
        <View
          key={badge.id}
          style={[
            styles.badgeIconSmall,
            {
              backgroundColor: getBadgeColor(badge.type),
              width: containerSize,
              height: containerSize,
              borderRadius: containerSize / 2,
              marginLeft: index > 0 ? -6 : 0,
              zIndex: visibleBadges.length - index,
            },
          ]}
        >
          <MaterialIcons 
            name={getBadgeIcon(badge.type) as any} 
            size={getIconSize()} 
            color="white" 
          />
        </View>
      ))}
      
      {remainingCount > 0 && (
        <View
          style={[
            styles.badgeIconSmall,
            styles.remainingBadge,
            {
              backgroundColor: colors.textMuted,
              width: containerSize,
              height: containerSize,
              borderRadius: containerSize / 2,
              marginLeft: -6,
            },
          ]}
        >
          <Text style={[styles.remainingText, { fontSize: getIconSize() - 4 }]}>
            +{remainingCount}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
  },
  badgeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
    padding: Spacing.md,
  },
  badgeIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  badgeContent: {
    flex: 1,
  },
  badgeName: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    marginBottom: Spacing.xs,
  },
  badgeDescription: {
    fontSize: Typography.fontSize.sm,
    marginBottom: Spacing.xs,
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.sm,
  },
  badgeDate: {
    fontSize: Typography.fontSize.xs,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxxl,
    paddingHorizontal: Spacing.xl,
  },
  emptyTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: Typography.fontSize.md,
    textAlign: 'center',
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.md,
  },
  badgeDisplayContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badgeIconSmall: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  remainingBadge: {
    // Additional styles for remaining count badge
  },
  remainingText: {
    color: 'white',
    fontWeight: Typography.fontWeight.bold,
  },
});