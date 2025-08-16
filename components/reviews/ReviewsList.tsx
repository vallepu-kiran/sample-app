import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { MaterialIcons } from '@expo/vector-icons';

import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '@/constants/Theme';
import { AppDispatch, RootState } from '@/store';
import { fetchEventReviews, Review, ReviewStats } from '@/store/slices/reviewSlice';
import { AnimatedCard } from '@/components/ui/AnimatedCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

interface StarDisplayProps {
  rating: number;
  size?: number;
  showNumber?: boolean;
}

const StarDisplay: React.FC<StarDisplayProps> = ({ rating, size = 16, showNumber = true }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <View style={styles.starDisplay}>
      <View style={styles.starsRow}>
        {[1, 2, 3, 4, 5].map((star) => (
          <MaterialIcons
            key={star}
            name={star <= rating ? 'star' : 'star-border'}
            size={size}
            color={star <= rating ? colors.warning : colors.textMuted}
          />
        ))}
      </View>
      {showNumber && (
        <Text style={[styles.ratingNumber, { color: colors.textSecondary }]}>
          {rating.toFixed(1)}
        </Text>
      )}
    </View>
  );
};

interface ReviewStatsProps {
  stats: ReviewStats;
}

const ReviewStatsComponent: React.FC<ReviewStatsProps> = ({ stats }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const getPercentage = (count: number, total: number) => {
    return total > 0 ? (count / total) * 100 : 0;
  };

  const totalReviews = stats.totalEventReviews;

  return (
    <Animated.View entering={FadeInUp.delay(200)}>
      <AnimatedCard style={styles.statsCard} variant="elevated">
        <Text style={[styles.statsTitle, { color: colors.text }]}>
          Review Summary
        </Text>

        <View style={styles.statsContent}>
          {/* Overall Rating */}
          <View style={styles.overallRating}>
            <Text style={[styles.overallNumber, { color: colors.text }]}>
              {stats.eventAverageRating.toFixed(1)}
            </Text>
            <StarDisplay rating={Math.round(stats.eventAverageRating)} size={24} showNumber={false} />
            <Text style={[styles.totalReviews, { color: colors.textSecondary }]}>
              {totalReviews} review{totalReviews !== 1 ? 's' : ''}
            </Text>
          </View>

          {/* Rating Distribution */}
          <View style={styles.distribution}>
            {[5, 4, 3, 2, 1].map((rating) => {
              const count = stats.ratingDistribution[rating as keyof typeof stats.ratingDistribution];
              const percentage = getPercentage(count, totalReviews);
              
              return (
                <View key={rating} style={styles.distributionRow}>
                  <Text style={[styles.distributionRating, { color: colors.text }]}>
                    {rating}
                  </Text>
                  <MaterialIcons name="star" size={16} color={colors.warning} />
                  
                  <View style={[styles.distributionBar, { backgroundColor: colors.surface }]}>
                    <View
                      style={[
                        styles.distributionFill,
                        {
                          backgroundColor: colors.primary,
                          width: `${percentage}%`,
                        },
                      ]}
                    />
                  </View>
                  
                  <Text style={[styles.distributionCount, { color: colors.textSecondary }]}>
                    {count}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      </AnimatedCard>
    </Animated.View>
  );
};

interface ReviewItemProps {
  review: Review;
  index: number;
}

const ReviewItem: React.FC<ReviewItemProps> = ({ review, index }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const displayName = review.isAnonymous 
    ? 'Anonymous User' 
    : `${review.user.firstName} ${review.user.lastName}`;

  return (
    <Animated.View entering={FadeInDown.delay(index * 100)}>
      <AnimatedCard style={styles.reviewCard} variant="elevated">
        {/* Reviewer Info */}
        <View style={styles.reviewHeader}>
          <View style={styles.reviewerInfo}>
            <Image
              source={
                review.isAnonymous || !review.user.profilePicture
                  ? require('@/assets/images/default-avatar.png')
                  : { uri: review.user.profilePicture }
              }
              style={[
                styles.reviewerAvatar,
                review.isAnonymous && { opacity: 0.5 }
              ]}
            />
            
            <View style={styles.reviewerDetails}>
              <View style={styles.nameRow}>
                <Text style={[styles.reviewerName, { color: colors.text }]}>
                  {displayName}
                </Text>
                {!review.isAnonymous && review.user.isVerified && (
                  <MaterialIcons name="verified" size={16} color={colors.primary} />
                )}
              </View>
              
              <Text style={[styles.reviewDate, { color: colors.textSecondary }]}>
                {formatDate(review.createdAt)}
              </Text>
            </View>
          </View>
        </View>

        {/* Ratings */}
        <View style={styles.ratingsSection}>
          <View style={styles.ratingRow}>
            <Text style={[styles.ratingLabel, { color: colors.textSecondary }]}>
              Event:
            </Text>
            <StarDisplay rating={review.eventRating} size={18} />
          </View>
          
          <View style={styles.ratingRow}>
            <Text style={[styles.ratingLabel, { color: colors.textSecondary }]}>
              Host:
            </Text>
            <StarDisplay rating={review.hostRating} size={18} />
          </View>
        </View>

        {/* Comments */}
        {review.eventComment && (
          <View style={styles.commentSection}>
            <Text style={[styles.commentLabel, { color: colors.textSecondary }]}>
              Event Review:
            </Text>
            <Text style={[styles.commentText, { color: colors.text }]}>
              {review.eventComment}
            </Text>
          </View>
        )}

        {review.hostComment && (
          <View style={styles.commentSection}>
            <Text style={[styles.commentLabel, { color: colors.textSecondary }]}>
              Host Review:
            </Text>
            <Text style={[styles.commentText, { color: colors.text }]}>
              {review.hostComment}
            </Text>
          </View>
        )}
      </AnimatedCard>
    </Animated.View>
  );
};

interface ReviewsListProps {
  eventId: number;
  showStats?: boolean;
}

export const ReviewsList: React.FC<ReviewsListProps> = ({ 
  eventId, 
  showStats = true 
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { reviewsByEvent, reviewStats, isLoading } = useSelector((state: RootState) => state.reviews);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const reviews = reviewsByEvent[eventId] || [];
  const stats = reviewStats[eventId];

  useEffect(() => {
    dispatch(fetchEventReviews(eventId));
  }, [dispatch, eventId]);

  const renderReview = ({ item, index }: { item: Review; index: number }) => (
    <ReviewItem review={item} index={index} />
  );

  const renderEmptyState = () => (
    <Animated.View 
      style={styles.emptyContainer}
      entering={FadeInUp.delay(400)}
    >
      <MaterialIcons name="rate-review" size={64} color={colors.textMuted} />
      <Text style={[styles.emptyTitle, { color: colors.text }]}>
        No Reviews Yet
      </Text>
      <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
        Be the first to share your experience with this event
      </Text>
    </Animated.View>
  );

  if (isLoading && reviews.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <LoadingSpinner size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {showStats && stats && <ReviewStatsComponent stats={stats} />}
      
      {reviews.length > 0 ? (
        <FlatList
          data={reviews}
          renderItem={renderReview}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          scrollEnabled={false} // Parent should handle scrolling
        />
      ) : (
        renderEmptyState()
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing.xxxl,
  },
  statsCard: {
    margin: Spacing.lg,
    marginBottom: Spacing.md,
  },
  statsTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    marginBottom: Spacing.lg,
  },
  statsContent: {
    flexDirection: 'row',
  },
  overallRating: {
    flex: 1,
    alignItems: 'center',
  },
  overallNumber: {
    fontSize: Typography.fontSize.xxxl,
    fontWeight: Typography.fontWeight.bold,
    marginBottom: Spacing.xs,
  },
  totalReviews: {
    fontSize: Typography.fontSize.sm,
    marginTop: Spacing.xs,
  },
  distribution: {
    flex: 2,
    paddingLeft: Spacing.lg,
  },
  distributionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  distributionRating: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    width: 12,
  },
  distributionBar: {
    flex: 1,
    height: 8,
    borderRadius: BorderRadius.xs,
    marginHorizontal: Spacing.sm,
    overflow: 'hidden',
  },
  distributionFill: {
    height: '100%',
    borderRadius: BorderRadius.xs,
  },
  distributionCount: {
    fontSize: Typography.fontSize.sm,
    width: 24,
    textAlign: 'right',
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
  },
  reviewCard: {
    marginBottom: Spacing.md,
  },
  reviewHeader: {
    marginBottom: Spacing.md,
  },
  reviewerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reviewerAvatar: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    marginRight: Spacing.md,
  },
  reviewerDetails: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  reviewerName: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    marginRight: Spacing.xs,
  },
  reviewDate: {
    fontSize: Typography.fontSize.sm,
  },
  ratingsSection: {
    marginBottom: Spacing.md,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  ratingLabel: {
    fontSize: Typography.fontSize.sm,
    width: 50,
    marginRight: Spacing.sm,
  },
  starDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starsRow: {
    flexDirection: 'row',
  },
  ratingNumber: {
    fontSize: Typography.fontSize.sm,
    marginLeft: Spacing.sm,
    fontWeight: Typography.fontWeight.medium,
  },
  commentSection: {
    marginBottom: Spacing.md,
  },
  commentLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    marginBottom: Spacing.xs,
  },
  commentText: {
    fontSize: Typography.fontSize.md,
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.md,
  },
  emptyContainer: {
    alignItems: 'center',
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
});