import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useDispatch } from 'react-redux';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  withTiming,
  interpolate,
  runOnJS,
  FadeInUp
} from 'react-native-reanimated';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '@/constants/Theme';
import { Event } from '@/store/slices/eventSlice';
import { likeEvent, joinEvent } from '@/store/slices/eventSlice';
import { AppDispatch } from '@/store';
import { AnimatedCard } from '@/components/ui/AnimatedCard';
import { AnimatedButton } from '@/components/ui/AnimatedButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { GlowCard } from '@/components/ui/GlowCard';

interface EventCardProps {
  event: Event;
}

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - (Spacing.md * 2);

export const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const dispatch = useDispatch<AppDispatch>();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const handleEventPress = () => {
    router.push(`/event/${event.id}` as any);
  };

  const handleLike = () => {
    dispatch(likeEvent(event.id));
  };

  const handleJoin = () => {
    if (event.isJoined) {
      return;
    }
    dispatch(joinEvent(event.id));
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    const isTomorrow = date.toDateString() === tomorrow.toDateString();
    
    if (isToday) {
      return `Today, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
    
    if (isTomorrow) {
      return `Tomorrow, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
    
    return date.toLocaleDateString([], { 
      weekday: 'short',
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = () => {
    switch (event.status || 'upcoming') {
      case 'upcoming':
        return colors.primary;
      case 'ongoing':
        return colors.success;
      case 'completed':
        return colors.textMuted;
      case 'cancelled':
        return colors.error;
      default:
        return colors.textMuted;
    }
  };

  const getStatusText = () => {
    switch (event.status || 'upcoming') {
      case 'upcoming':
        return 'Upcoming';
      case 'ongoing':
        return 'Live Now';
      case 'completed':
        return 'Completed';
      case 'cancelled':
        return 'Cancelled';
      default:
        return event.status || 'Active';
    }
  };

  const likeScale = useSharedValue(1);
  const joinScale = useSharedValue(1);

  const likeAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: likeScale.value }]
  }));

  const joinAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: joinScale.value }]
  }));

  const animatedHandleLike = () => {
    likeScale.value = withSpring(1.2, { damping: 10, stiffness: 150 }, () => {
      likeScale.value = withSpring(1, { damping: 15, stiffness: 200 });
    });
    handleLike();
  };

  const animatedHandleJoin = () => {
    joinScale.value = withSpring(0.95, { damping: 15, stiffness: 150 }, () => {
      joinScale.value = withSpring(1, { damping: 15, stiffness: 200 });
    });
    handleJoin();
  };

  return (
    <AnimatedCard 
      style={[styles.container, { width: CARD_WIDTH }]} 
      variant="elevated"
      pressable={true}
      onPress={handleEventPress}
      animationType="slideUp"
      hover={true}
    >
        {/* Event Image */}
        {event.images && event.images.length > 0 && (
          <Image
            source={{ uri: event.images[0] }}
            style={styles.image}
            contentFit="cover"
          />
        )}

        {/* Event Content */}
        <View style={styles.content}>
          {/* Header with title and status */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
              {event.title}
            </Text>
            <StatusBadge
              status={(event.status || 'upcoming') === 'ongoing' ? 'live' : (event.status || 'upcoming') as any}
              size="small"
              animated={(event.status || 'upcoming') === 'ongoing'}
            />
          </View>

          {/* Creator info */}
          {event.creator && (
            <View style={styles.creatorRow}>
              <Image
                source={{ 
                  uri: event.creator.profilePicture || 'https://via.placeholder.com/32' 
                }}
                style={styles.creatorAvatar}
              />
              <Text style={[styles.creatorName, { color: colors.textSecondary }]}>
                {event.creator.firstName} {event.creator.lastName}
              </Text>
              {event.creator.isVerified && (
                <MaterialIcons
                  name="verified"
                  size={16}
                  color={colors.primary}
                  style={styles.verifiedIcon}
                />
              )}
            </View>
          )}

          {/* Date and location */}
          <View style={styles.detailsRow}>
            <MaterialIcons name="schedule" size={16} color={colors.textSecondary} />
            <Text style={[styles.detailText, { color: colors.textSecondary }]}>
              {formatDate(event.startDateTime)}
            </Text>
          </View>

          <View style={styles.detailsRow}>
            <MaterialIcons name="location-on" size={16} color={colors.textSecondary} />
            <Text 
              style={[styles.detailText, { color: colors.textSecondary }]} 
              numberOfLines={1}
            >
              {event.location}
            </Text>
          </View>

          {/* Description */}
          <Text 
            style={[styles.description, { color: colors.textSecondary }]} 
            numberOfLines={2}
          >
            {event.description}
          </Text>

          {/* Tags */}
          {event.tags && event.tags.length > 0 && (
            <View style={styles.tagsContainer}>
              {event.tags.slice(0, 3).map((tag, index) => (
                <View key={index} style={[styles.tag, { backgroundColor: colors.primary + '15' }]}>
                  <Text style={[styles.tagText, { color: colors.primary }]}>
                    {tag}
                  </Text>
                </View>
              ))}
              {event.tags.length > 3 && (
                <Text style={[styles.moreTagsText, { color: colors.textMuted }]}>
                  +{event.tags.length - 3} more
                </Text>
              )}
            </View>
          )}

          {/* Footer with stats and actions */}
          <View style={styles.footer}>
            <View style={styles.stats}>
              <View style={styles.statItem}>
                <MaterialIcons name="people" size={16} color={colors.textSecondary} />
                <Text style={[styles.statText, { color: colors.textSecondary }]}>
                  {event.currentAttendees}{event.maxAttendees ? ` / ${event.maxAttendees}` : ''}
                </Text>
              </View>

              <TouchableOpacity style={styles.statItem} onPress={handleLike}>
                <MaterialIcons 
                  name={event.isLiked ? "favorite" : "favorite-border"} 
                  size={16} 
                  color={event.isLiked ? colors.error : colors.textSecondary} 
                />
                <Text style={[styles.statText, { color: colors.textSecondary }]}>
                  {event.likes}
                </Text>
              </TouchableOpacity>

              {event.averageRating > 0 && (
                <View style={styles.statItem}>
                  <MaterialIcons name="star" size={16} color={colors.secondary} />
                  <Text style={[styles.statText, { color: colors.textSecondary }]}>
                    {event.averageRating.toFixed(1)}
                  </Text>
                </View>
              )}
            </View>

            <Animated.View style={joinAnimatedStyle}>
              <AnimatedButton
                title={event.isJoined ? "Joined" : "Join Event"}
                onPress={animatedHandleJoin}
                variant={event.isJoined ? "outline" : "primary"}
                size="small"
                disabled={event.isJoined}
                style={styles.joinButton}
                animationType="bounce"
              />
            </Animated.View>
          </View>
        </View>
    </AnimatedCard>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 200,
    borderTopLeftRadius: BorderRadius.lg,
    borderTopRightRadius: BorderRadius.lg,
  },
  content: {
    padding: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  title: {
    flex: 1,
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    marginRight: Spacing.sm,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  statusText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.medium,
  },
  creatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  creatorAvatar: {
    width: 24,
    height: 24,
    borderRadius: BorderRadius.full,
    marginRight: Spacing.xs,
  },
  creatorName: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
  },
  verifiedIcon: {
    marginLeft: Spacing.xs,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  detailText: {
    fontSize: Typography.fontSize.sm,
    marginLeft: Spacing.xs,
    flex: 1,
  },
  description: {
    fontSize: Typography.fontSize.sm,
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.sm,
    marginVertical: Spacing.sm,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  tag: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    marginRight: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  tagText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.medium,
  },
  moreTagsText: {
    fontSize: Typography.fontSize.xs,
    fontStyle: 'italic',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  statText: {
    fontSize: Typography.fontSize.sm,
    marginLeft: Spacing.xs,
  },
  joinButton: {
    paddingHorizontal: Spacing.lg,
  },
});