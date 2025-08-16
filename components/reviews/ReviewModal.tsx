import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import Animated, { FadeInDown, FadeInUp, BounceIn } from 'react-native-reanimated';
import { MaterialIcons } from '@expo/vector-icons';

import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '@/constants/Theme';
import { AppDispatch, RootState } from '@/store';
import { submitReview, updateReview, Review } from '@/store/slices/reviewSlice';
import { AnimatedButton } from '@/components/ui/AnimatedButton';
import { AnimatedCard } from '@/components/ui/AnimatedCard';

interface StarRatingProps {
  rating: number;
  onRatingChange: (rating: number) => void;
  size?: number;
  color?: string;
  disabled?: boolean;
}

const StarRating: React.FC<StarRatingProps> = ({
  rating,
  onRatingChange,
  size = 32,
  color,
  disabled = false,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const starColor = color || colors.warning;

  return (
    <View style={styles.starsContainer}>
      {[1, 2, 3, 4, 5].map((star) => (
        <TouchableOpacity
          key={star}
          onPress={() => !disabled && onRatingChange(star)}
          disabled={disabled}
          style={styles.starButton}
        >
          <Animated.View entering={BounceIn.delay(star * 100)}>
            <MaterialIcons
              name={star <= rating ? 'star' : 'star-border'}
              size={size}
              color={star <= rating ? starColor : colors.textMuted}
            />
          </Animated.View>
        </TouchableOpacity>
      ))}
    </View>
  );
};

interface ReviewModalProps {
  visible: boolean;
  onClose: () => void;
  event: {
    id: number;
    title: string;
    creator: {
      id: number;
      firstName: string;
      lastName: string;
    };
  };
  existingReview?: Review | null;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({
  visible,
  onClose,
  event,
  existingReview,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading } = useSelector((state: RootState) => state.reviews);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [eventRating, setEventRating] = useState(existingReview?.eventRating || 0);
  const [hostRating, setHostRating] = useState(existingReview?.hostRating || 0);
  const [eventComment, setEventComment] = useState(existingReview?.eventComment || '');
  const [hostComment, setHostComment] = useState(existingReview?.hostComment || '');
  const [isAnonymous, setIsAnonymous] = useState(existingReview?.isAnonymous || false);

  useEffect(() => {
    if (existingReview) {
      setEventRating(existingReview.eventRating);
      setHostRating(existingReview.hostRating);
      setEventComment(existingReview.eventComment || '');
      setHostComment(existingReview.hostComment || '');
      setIsAnonymous(existingReview.isAnonymous);
    }
  }, [existingReview]);

  const handleSubmit = async () => {
    if (eventRating === 0 || hostRating === 0) {
      Alert.alert('Rating Required', 'Please provide both event and host ratings');
      return;
    }

    try {
      if (existingReview) {
        await dispatch(updateReview({
          reviewId: existingReview.id,
          updates: {
            eventRating,
            hostRating,
            eventComment: eventComment.trim() || undefined,
            hostComment: hostComment.trim() || undefined,
            isAnonymous,
          },
        })).unwrap();
        Alert.alert('Success', 'Review updated successfully!');
      } else {
        await dispatch(submitReview({
          eventId: event.id,
          hostId: event.creator.id,
          eventRating,
          hostRating,
          eventComment: eventComment.trim() || undefined,
          hostComment: hostComment.trim() || undefined,
          isAnonymous,
        })).unwrap();
        Alert.alert('Success', 'Review submitted successfully!');
      }
      onClose();
    } catch (error) {
      Alert.alert('Error', error as string);
    }
  };

  const getRatingText = (rating: number) => {
    switch (rating) {
      case 1: return 'Poor';
      case 2: return 'Fair';
      case 3: return 'Good';
      case 4: return 'Very Good';
      case 5: return 'Excellent';
      default: return 'Not Rated';
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Header */}
        <Animated.View 
          style={[styles.header, { borderBottomColor: colors.border }]}
          entering={FadeInDown.delay(200)}
        >
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <MaterialIcons name="close" size={24} color={colors.text} />
          </TouchableOpacity>
          
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            {existingReview ? 'Edit Review' : 'Write Review'}
          </Text>
          
          <View style={styles.headerSpacer} />
        </Animated.View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Event Info */}
          <Animated.View entering={FadeInUp.delay(400)}>
            <AnimatedCard style={styles.eventCard} variant="elevated">
              <Text style={[styles.eventTitle, { color: colors.text }]}>
                {event.title}
              </Text>
              <Text style={[styles.hostName, { color: colors.textSecondary }]}>
                Hosted by {event.creator.firstName} {event.creator.lastName}
              </Text>
            </AnimatedCard>
          </Animated.View>

          {/* Event Rating */}
          <Animated.View entering={FadeInUp.delay(600)}>
            <AnimatedCard style={styles.ratingCard} variant="elevated">
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Rate the Event
              </Text>
              <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
                How was the overall event experience?
              </Text>
              
              <StarRating
                rating={eventRating}
                onRatingChange={setEventRating}
                size={40}
              />
              
              <Text style={[styles.ratingText, { color: colors.primary }]}>
                {getRatingText(eventRating)}
              </Text>

              <TextInput
                style={[
                  styles.commentInput,
                  {
                    backgroundColor: colors.surface,
                    color: colors.text,
                    borderColor: colors.border,
                  }
                ]}
                placeholder="Share your thoughts about the event (optional)"
                placeholderTextColor={colors.textMuted}
                value={eventComment}
                onChangeText={setEventComment}
                multiline
                numberOfLines={3}
                maxLength={500}
              />
            </AnimatedCard>
          </Animated.View>

          {/* Host Rating */}
          <Animated.View entering={FadeInUp.delay(800)}>
            <AnimatedCard style={styles.ratingCard} variant="elevated">
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Rate the Host
              </Text>
              <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
                How was the host's organization and communication?
              </Text>
              
              <StarRating
                rating={hostRating}
                onRatingChange={setHostRating}
                size={40}
              />
              
              <Text style={[styles.ratingText, { color: colors.primary }]}>
                {getRatingText(hostRating)}
              </Text>

              <TextInput
                style={[
                  styles.commentInput,
                  {
                    backgroundColor: colors.surface,
                    color: colors.text,
                    borderColor: colors.border,
                  }
                ]}
                placeholder="Share your thoughts about the host (optional)"
                placeholderTextColor={colors.textMuted}
                value={hostComment}
                onChangeText={setHostComment}
                multiline
                numberOfLines={3}
                maxLength={500}
              />
            </AnimatedCard>
          </Animated.View>

          {/* Privacy Options */}
          <Animated.View entering={FadeInUp.delay(1000)}>
            <AnimatedCard style={styles.privacyCard} variant="elevated">
              <View style={styles.privacyRow}>
                <View style={styles.privacyContent}>
                  <Text style={[styles.privacyTitle, { color: colors.text }]}>
                    Anonymous Review
                  </Text>
                  <Text style={[styles.privacySubtitle, { color: colors.textSecondary }]}>
                    Hide your name from this review
                  </Text>
                </View>
                
                <Switch
                  value={isAnonymous}
                  onValueChange={setIsAnonymous}
                  trackColor={{ false: colors.border, true: colors.primary + '40' }}
                  thumbColor={isAnonymous ? colors.primary : colors.textMuted}
                />
              </View>
            </AnimatedCard>
          </Animated.View>

          {/* Submit Button */}
          <Animated.View 
            style={styles.submitContainer}
            entering={FadeInUp.delay(1200)}
          >
            <AnimatedButton
              title={existingReview ? 'Update Review' : 'Submit Review'}
              onPress={handleSubmit}
              loading={isLoading}
              disabled={eventRating === 0 || hostRating === 0}
              style={styles.submitButton}
              animationType="scale"
            />
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    shadowColor: Shadows.small.shadowColor,
    shadowOffset: Shadows.small.shadowOffset,
    shadowOpacity: Shadows.small.shadowOpacity,
    shadowRadius: Shadows.small.shadowRadius,
    elevation: Shadows.small.elevation,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
  },
  headerSpacer: {
    width: 40,
  },
  eventCard: {
    margin: Spacing.lg,
    marginBottom: Spacing.md,
  },
  eventTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    marginBottom: Spacing.xs,
  },
  hostName: {
    fontSize: Typography.fontSize.md,
  },
  ratingCard: {
    margin: Spacing.lg,
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    marginBottom: Spacing.xs,
  },
  sectionSubtitle: {
    fontSize: Typography.fontSize.sm,
    marginBottom: Spacing.lg,
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.sm,
  },
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  starButton: {
    padding: Spacing.xs,
  },
  ratingText: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  commentInput: {
    borderWidth: 1,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontSize: Typography.fontSize.md,
    textAlignVertical: 'top',
    minHeight: 80,
  },
  privacyCard: {
    margin: Spacing.lg,
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  privacyContent: {
    flex: 1,
    marginRight: Spacing.md,
  },
  privacyTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    marginBottom: Spacing.xs,
  },
  privacySubtitle: {
    fontSize: Typography.fontSize.sm,
  },
  submitContainer: {
    padding: Spacing.lg,
  },
  submitButton: {
    marginBottom: Spacing.lg,
  },
});