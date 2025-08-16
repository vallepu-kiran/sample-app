import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import Animated, { FadeInDown, FadeInUp, SlideInUp } from 'react-native-reanimated';
import { MaterialIcons } from '@expo/vector-icons';

import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '@/constants/Theme';
import { AppDispatch, RootState } from '@/store';
import { fetchEventById, joinEvent, leaveEvent, likeEvent } from '@/store/slices/eventSlice';
import { AnimatedButton } from '@/components/ui/AnimatedButton';
import { AnimatedCard } from '@/components/ui/AnimatedCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

const { width } = Dimensions.get('window');

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const { currentEvent, isLoading } = useSelector((state: RootState) => state.events);
  const { user } = useSelector((state: RootState) => state.auth);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [isJoining, setIsJoining] = useState(false);

  useEffect(() => {
    if (id) {
      dispatch(fetchEventById(parseInt(id)));
    }
  }, [id, dispatch]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleJoinEvent = async () => {
    if (!currentEvent || !user) return;

    setIsJoining(true);
    try {
      if (currentEvent.isJoined) {
        await dispatch(leaveEvent(currentEvent.id)).unwrap();
        Alert.alert('Success', 'You have left the event');
      } else {
        await dispatch(joinEvent(currentEvent.id)).unwrap();
        Alert.alert('Success', 'You have joined the event!');
      }
    } catch (error) {
      Alert.alert('Error', error as string);
    } finally {
      setIsJoining(false);
    }
  };

  const handleLikeEvent = () => {
    if (!currentEvent) return;
    dispatch(likeEvent(currentEvent.id));
  };

  const handleChatPress = () => {
    if (currentEvent?.isJoined) {
      router.push({
        pathname: '/chat/[eventId]',
        params: { eventId: currentEvent.id.toString() }
      });
    } else {
      Alert.alert('Join Required', 'You need to join the event to access the chat');
    }
  };

  if (isLoading || !currentEvent) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <MaterialIcons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
        <View style={styles.loadingContainer}>
          <LoadingSpinner size="large" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <Animated.View 
        style={[styles.header, { backgroundColor: colors.background }]}
        entering={SlideInUp.duration(600)}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={handleLikeEvent} style={styles.actionButton}>
            <MaterialIcons
              name={currentEvent.isLiked ? 'favorite' : 'favorite-border'}
              size={24}
              color={currentEvent.isLiked ? colors.error : colors.text}
            />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton}>
            <MaterialIcons name="share" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
      </Animated.View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Event Image */}
        <Animated.View entering={FadeInDown.delay(200)}>
          <Image
            source={
              currentEvent.images && currentEvent.images.length > 0
                ? { uri: currentEvent.images[0] }
                : require('@/assets/images/event-placeholder.png')
            }
            style={styles.eventImage}
            resizeMode="cover"
          />
        </Animated.View>

        {/* Content */}
        <View style={styles.content}>
          {/* Title and Status */}
          <Animated.View entering={FadeInUp.delay(400)}>
            <AnimatedCard style={styles.titleCard} variant="elevated">
              <View style={styles.titleRow}>
                <Text style={[styles.title, { color: colors.text }]}>
                  {currentEvent.title}
                </Text>
                <View style={[
                  styles.statusBadge,
                  { backgroundColor: colors.primary }
                ]}>
                  <Text style={[styles.statusText, { color: colors.white }]}>
                    {currentEvent.status?.toUpperCase() || 'ACTIVE'}
                  </Text>
                </View>
              </View>

              <Text style={[styles.description, { color: colors.textSecondary }]}>
                {currentEvent.description}
              </Text>
            </AnimatedCard>
          </Animated.View>

          {/* Event Details */}
          <Animated.View entering={FadeInUp.delay(600)}>
            <AnimatedCard style={styles.detailsCard} variant="elevated">
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Event Details
              </Text>

              <View style={styles.detailRow}>
                <MaterialIcons name="schedule" size={20} color={colors.primary} />
                <View style={styles.detailContent}>
                  <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>
                    Starts
                  </Text>
                  <Text style={[styles.detailValue, { color: colors.text }]}>
                    {formatDate(currentEvent.startDateTime)}
                  </Text>
                </View>
              </View>

              <View style={styles.detailRow}>
                <MaterialIcons name="schedule" size={20} color={colors.secondary} />
                <View style={styles.detailContent}>
                  <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>
                    Ends
                  </Text>
                  <Text style={[styles.detailValue, { color: colors.text }]}>
                    {formatDate(currentEvent.endDateTime)}
                  </Text>
                </View>
              </View>

              <View style={styles.detailRow}>
                <MaterialIcons name="location-on" size={20} color={colors.success} />
                <View style={styles.detailContent}>
                  <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>
                    Location
                  </Text>
                  <Text style={[styles.detailValue, { color: colors.text }]}>
                    {currentEvent.location}
                  </Text>
                </View>
              </View>

              <View style={styles.detailRow}>
                <MaterialIcons name="people" size={20} color={colors.warning} />
                <View style={styles.detailContent}>
                  <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>
                    Attendees
                  </Text>
                  <Text style={[styles.detailValue, { color: colors.text }]}>
                    {currentEvent.currentAttendees}
                    {currentEvent.maxAttendees && ` / ${currentEvent.maxAttendees}`} people
                  </Text>
                </View>
              </View>
            </AnimatedCard>
          </Animated.View>

          {/* Host Info */}
          {currentEvent.creator && (
            <Animated.View entering={FadeInUp.delay(800)}>
              <AnimatedCard style={styles.hostCard} variant="elevated">
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  Hosted by
                </Text>
                
                <View style={styles.hostRow}>
                  <Image
                    source={
                      currentEvent.creator.profilePicture
                        ? { uri: currentEvent.creator.profilePicture }
                        : require('@/assets/images/default-avatar.png')
                    }
                    style={styles.hostAvatar}
                  />
                  
                  <View style={styles.hostInfo}>
                    <View style={styles.hostNameRow}>
                      <Text style={[styles.hostName, { color: colors.text }]}>
                        {currentEvent.creator.firstName} {currentEvent.creator.lastName}
                      </Text>
                      {currentEvent.creator.isVerified && (
                        <MaterialIcons name="verified" size={16} color={colors.primary} />
                      )}
                    </View>
                    
                    <View style={styles.hostRating}>
                      <MaterialIcons name="star" size={16} color={colors.warning} />
                      <Text style={[styles.ratingText, { color: colors.textSecondary }]}>
                        {currentEvent.creator.averageRating.toFixed(1)} ({currentEvent.creator.totalRatings} reviews)
                      </Text>
                    </View>
                  </View>
                </View>
              </AnimatedCard>
            </Animated.View>
          )}

          {/* Tags */}
          {currentEvent.tags && currentEvent.tags.length > 0 && (
            <Animated.View entering={FadeInUp.delay(1000)}>
              <View style={styles.tagsContainer}>
                {currentEvent.tags.map((tag, index) => (
                  <View key={index} style={[styles.tag, { backgroundColor: colors.surface }]}>
                    <Text style={[styles.tagText, { color: colors.primary }]}>
                      {tag}
                    </Text>
                  </View>
                ))}
              </View>
            </Animated.View>
          )}
        </View>
      </ScrollView>

      {/* Bottom Actions */}
      <Animated.View 
        style={[styles.bottomActions, { backgroundColor: colors.background }]}
        entering={FadeInUp.delay(1200)}
      >
        <AnimatedButton
          title="Chat"
          onPress={handleChatPress}
          variant="outline"
          size="medium"
          style={styles.chatButton}
          disabled={!currentEvent.isJoined}
        />
        
        <AnimatedButton
          title={currentEvent.isJoined ? 'Leave Event' : 'Join Event'}
          onPress={handleJoinEvent}
          variant={currentEvent.isJoined ? 'secondary' : 'primary'}
          size="medium"
          loading={isJoining}
          style={styles.joinButton}
        />
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    zIndex: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerActions: {
    flexDirection: 'row',
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Spacing.sm,
  },
  eventImage: {
    width: width,
    height: 250,
  },
  content: {
    padding: Spacing.lg,
  },
  titleCard: {
    marginBottom: Spacing.lg,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  title: {
    flex: 1,
    fontSize: Typography.fontSize.xxl,
    fontWeight: Typography.fontWeight.bold,
    lineHeight: Typography.lineHeight.tight * Typography.fontSize.xxl,
    marginRight: Spacing.md,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  statusText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
  },
  description: {
    fontSize: Typography.fontSize.md,
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.md,
  },
  detailsCard: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    marginBottom: Spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  detailContent: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  detailLabel: {
    fontSize: Typography.fontSize.sm,
    marginBottom: Spacing.xs,
  },
  detailValue: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.medium,
  },
  hostCard: {
    marginBottom: Spacing.lg,
  },
  hostRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hostAvatar: {
    width: 50,
    height: 50,
    borderRadius: BorderRadius.full,
    marginRight: Spacing.md,
  },
  hostInfo: {
    flex: 1,
  },
  hostNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  hostName: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    marginRight: Spacing.xs,
  },
  hostRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: Typography.fontSize.sm,
    marginLeft: Spacing.xs,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: Spacing.lg,
  },
  tag: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    marginRight: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  tagText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
  },
  bottomActions: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    shadowColor: Shadows.large.shadowColor,
    shadowOffset: Shadows.large.shadowOffset,
    shadowOpacity: Shadows.large.shadowOpacity,
    shadowRadius: Shadows.large.shadowRadius,
    elevation: Shadows.large.elevation,
  },
  chatButton: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  joinButton: {
    flex: 2,
    marginLeft: Spacing.sm,
  },
});