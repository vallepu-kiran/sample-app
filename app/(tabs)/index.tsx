import React, { useEffect, useState } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
  Text,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown, SlideInUp } from 'react-native-reanimated';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, Typography } from '@/constants/Theme';
import { AppDispatch, RootState } from '@/store';
import { fetchEvents, Event } from '@/store/slices/eventSlice';
import { EventCard } from '@/components/events/EventCard';
import { EventFilters } from '@/components/events/EventFilters';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { SkeletonCard } from '@/components/ui/SkeletonLoader';
import { FloatingActionButton } from '@/components/ui/FloatingActionButton';
import { MaterialIcons } from '@expo/vector-icons';

export default function EventsScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { events, isLoading, hasMore, filters } = useSelector((state: RootState) => state.events);
  const { refreshing } = useSelector((state: RootState) => state.ui);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    // Fetch events on component mount only if no events exist and not currently loading
    if (events.length === 0 && !isLoading) {
      dispatch(fetchEvents({ ...filters, reset: true }));
    }
  }, [dispatch]); // Removed filters and events from dependencies to prevent excessive fetching

  const handleRefresh = () => {
    dispatch(fetchEvents({ ...filters, reset: true }));
  };

  const handleLoadMore = () => {
    if (!isLoading && hasMore) {
      dispatch(fetchEvents(filters));
    }
  };

  const renderEventCard = ({ item, index }: { item: Event; index: number }) => (
    <Animated.View 
      entering={FadeInDown.delay(index * 100).springify()}
      key={item.id}
    >
      <EventCard event={item} />
    </Animated.View>
  );

  const renderFooter = () => {
    if (!isLoading || !events || events.length === 0) return null;
    return (
      <Animated.View 
        style={styles.footerLoader}
        entering={FadeInDown.duration(300)}
      >
        <LoadingSpinner size="small" />
      </Animated.View>
    );
  };

  const renderEmpty = () => {
    if (isLoading) return null;
    return (
      <Animated.View 
        style={styles.emptyContainer}
        entering={FadeInDown.delay(300).duration(600)}
      >
        <MaterialIcons 
          name="event-available" 
          size={64} 
          color={colors.textMuted} 
          style={styles.emptyIcon}
        />
        <Text style={[styles.emptyTitle, { color: colors.text }]}>
          No Events Found
        </Text>
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          Discover amazing events happening around you or create your own!
        </Text>
      </Animated.View>
    );
  };

  const renderSkeletonLoader = () => (
    <View style={styles.skeletonContainer}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Animated.View
          key={index}
          entering={FadeInDown.delay(index * 100).duration(400)}
        >
          <SkeletonCard style={styles.skeletonCard} />
        </Animated.View>
      ))}
    </View>
  );

  if (isLoading && (!events || events.length === 0)) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <Animated.View 
          style={styles.header}
          entering={SlideInUp.duration(600)}
        >
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            Discover Events
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            Find exciting events happening near you
          </Text>
        </Animated.View>
        {renderSkeletonLoader()}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View 
        style={styles.header}
        entering={SlideInUp.duration(600)}
      >
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Discover Events
        </Text>
        <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
          Find exciting events happening near you
        </Text>
      </Animated.View>

      <EventFilters 
        visible={showFilters}
        onClose={() => setShowFilters(false)}
        onToggle={() => setShowFilters(!showFilters)}
      />
      
      <FlatList
        data={events || []}
        renderItem={renderEventCard}
        keyExtractor={(item, index) => item.id?.toString() || index.toString()}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing.events}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.1}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
      />

      <FloatingActionButton
        onPress={() => setShowFilters(!showFilters)}
        icon="filter-list"
        variant="secondary"
        size="medium"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: 'transparent',
  },
  headerTitle: {
    fontSize: Typography.fontSize.xxl,
    fontWeight: Typography.fontWeight.bold,
    marginBottom: Spacing.xs,
  },
  headerSubtitle: {
    fontSize: Typography.fontSize.md,
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.md,
  },
  listContainer: {
    padding: Spacing.md,
    flexGrow: 1,
    paddingBottom: 100, // Space for FAB
  },
  footerLoader: {
    paddingVertical: Spacing.lg,
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  emptyIcon: {
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  emptyText: {
    textAlign: 'center',
    fontSize: Typography.fontSize.md,
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.md,
  },
  skeletonContainer: {
    padding: Spacing.md,
  },
  skeletonCard: {
    marginBottom: Spacing.md,
  },
});
