import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  Dimensions,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { MaterialIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import Animated, { 
  FadeInDown, 
  FadeInUp, 
  FadeInLeft, 
  FadeInRight,
  SlideInUp,
  BounceIn
} from 'react-native-reanimated';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '@/constants/Theme';
import { AppDispatch, RootState } from '@/store';
import { fetchEvents, Event } from '@/store/slices/eventSlice';
import { EventCard } from '@/components/events/EventCard';
import { LocationBasedEvents } from '@/components/events/LocationBasedEvents';
import { AnimatedCard } from '@/components/ui/AnimatedCard';
import { AnimatedButton } from '@/components/ui/AnimatedButton';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { SkeletonCard } from '@/components/ui/SkeletonLoader';
import { GradientBackground } from '@/components/ui/GradientBackground';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { GlowCard } from '@/components/ui/GlowCard';
import { Button } from '@/components/ui/Button';

const { width, height } = Dimensions.get('window');
const MAP_HEIGHT = height * 0.4;

type ViewMode = 'map' | 'list' | 'categories' | 'location';

const POPULAR_CATEGORIES = [
  { name: 'Music', icon: 'music-note', color: '#FF6B6B' },
  { name: 'Food', icon: 'restaurant', color: '#4ECDC4' },
  { name: 'Sports', icon: 'sports-soccer', color: '#45B7D1' },
  { name: 'Technology', icon: 'computer', color: '#96CEB4' },
  { name: 'Art', icon: 'palette', color: '#FFEAA7' },
  { name: 'Business', icon: 'business', color: '#DDA0DD' },
];

export default function ExploreScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { events, isLoading } = useSelector((state: RootState) => state.events);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [viewMode, setViewMode] = useState<ViewMode>('categories');
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  useEffect(() => {
    getCurrentLocation();
    dispatch(fetchEvents({ reset: true }));
  }, [dispatch]);

  useEffect(() => {
    if (location) {
      fetchNearbyEvents();
    }
  }, [location]);

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('Permission to access location was denied');
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({});
      setLocation({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      });
    } catch (error) {
      console.error('Error getting location:', error);
    }
  };

  const fetchNearbyEvents = () => {
    if (location) {
      dispatch(fetchEvents({
        userLocation: location || undefined,
        radius: 25,
        status: 'upcoming',
        reset: true,
      }));
    }
  };

  const handleCategoryPress = (category: string) => {
    dispatch(fetchEvents({
      tags: [category],
      userLocation: location || undefined,
      radius: 50,
      reset: true,
    }));
    setViewMode('list');
  };

  const handleLocationSelect = (location: { latitude: number; longitude: number; address: string }) => {
    dispatch(fetchEvents({
      userLocation: { latitude: location.latitude, longitude: location.longitude },
      radius: 10, // 10km radius
      reset: true,
    }));
  };

  const renderMapView = () => {
    if (!location) {
      return (
        <View style={[styles.mapContainer, { backgroundColor: colors.surface }]}>
          <LoadingSpinner />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Getting your location...
          </Text>
        </View>
      );
    }

    return (
      <View style={[styles.map, { backgroundColor: colors.surface }]}>
        <View style={styles.mapPlaceholder}>
          <MaterialIcons name="map" size={48} color={colors.textMuted} />
          <Text style={[styles.placeholderText, { color: colors.text }]}>
            Map View
          </Text>
          <Text style={[styles.placeholderSubtext, { color: colors.textSecondary }]}>
            Interactive map showing nearby events
          </Text>
          <Text style={[styles.locationText, { color: colors.textMuted }]}>
            Location: {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
          </Text>
          <Text style={[styles.eventsCountText, { color: colors.primary }]}>
            {(events || []).filter(event => event.latitude && event.longitude).length} events nearby
          </Text>
        </View>
      </View>
    );
  };

  const renderCategoryCard = ({ item, index }: { item: typeof POPULAR_CATEGORIES[0]; index: number }) => (
    <Animated.View
      entering={FadeInUp.delay(index * 100).springify()}
    >
      <GlowCard
        style={styles.categoryCard}
        glowColor={item.color}
        intensity="medium"
        animated={false}
      >
        <TouchableOpacity
          style={styles.categoryCardContent}
          onPress={() => handleCategoryPress(item.name)}
        >
          <Animated.View 
            style={styles.categoryIconContainer}
            entering={BounceIn.delay(index * 150)}
          >
            <MaterialIcons
              name={item.icon as any}
              size={36}
              color={item.color}
              style={styles.categoryIcon}
            />
          </Animated.View>
          <Text style={[styles.categoryName, { color: colors.text }]}>
            {item.name}
          </Text>
          <View style={[styles.categoryAccent, { backgroundColor: item.color }]} />
        </TouchableOpacity>
      </GlowCard>
    </Animated.View>
  );

  const renderListView = () => (
    <FlatList
      data={events || []}
      renderItem={({ item }) => <EventCard event={item} />}
      keyExtractor={(item) => item.id.toString()}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
      ListEmptyComponent={() => (
        <View style={styles.emptyContainer}>
          <MaterialIcons name="event-available" size={64} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            No events found
          </Text>
          <Text style={[styles.emptyMessage, { color: colors.textSecondary }]}>
            Try exploring different categories or check back later
          </Text>
        </View>
      )}
    />
  );

  const renderLocationView = () => (
    <LocationBasedEvents 
      events={events || []}
      onLocationSelect={handleLocationSelect}
    />
  );

  const renderCategoriesView = () => (
    <ScrollView
      contentContainerStyle={styles.categoriesContent}
      showsVerticalScrollIndicator={false}
    >
      <Animated.View entering={FadeInDown.delay(200)}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Popular Categories
        </Text>
        <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
          Discover events by your interests
        </Text>
      </Animated.View>
      
      <FlatList
        data={POPULAR_CATEGORIES}
        renderItem={renderCategoryCard}
        keyExtractor={(item) => item.name}
        numColumns={2}
        scrollEnabled={false}
        columnWrapperStyle={styles.categoryRow}
        contentContainerStyle={styles.categoriesGrid}
      />

      {events && events.length > 0 && (
        <Animated.View 
          entering={FadeInUp.delay(600)}
          style={styles.featuredSection}
        >
          <AnimatedCard style={styles.trendingSection} variant="elevated">
            <View style={styles.featuredHeader}>
              <MaterialIcons name="star" size={24} color={colors.secondary} />
              <Text style={[styles.sectionTitle, { color: colors.text, marginLeft: Spacing.sm }]}>
                Featured Events
              </Text>
            </View>
            <Text style={[styles.sectionSubtitle, { color: colors.textSecondary, marginBottom: Spacing.md }]}>
              Hand-picked events just for you
            </Text>
            {events.slice(0, 3).map((event, index) => (
              <Animated.View
                key={event.id}
                entering={FadeInLeft.delay(800 + index * 100)}
              >
                <EventCard event={event} />
              </Animated.View>
            ))}
          </AnimatedCard>
        </Animated.View>
      )}
    </ScrollView>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <Animated.View 
        style={[styles.header, { borderBottomColor: colors.border }]}
        entering={SlideInUp.duration(600)}
      >
        <View style={styles.headerContent}>
          <View>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              Explore Events
            </Text>
            <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
              Find amazing events near you
            </Text>
          </View>
          
          <View style={[styles.viewModeToggle, { backgroundColor: colors.surface }]}>
            {(['map', 'list', 'categories', 'location'] as ViewMode[]).map((mode, index) => (
              <Animated.View
                key={mode}
                entering={FadeInRight.delay(400 + index * 100)}
              >
                <TouchableOpacity
                  style={[
                    styles.viewModeButton,
                    {
                      backgroundColor: viewMode === mode ? colors.primary : 'transparent',
                    }
                  ]}
                  onPress={() => setViewMode(mode)}
                >
                  <MaterialIcons
                    name={
                      mode === 'map' ? 'map' :
                      mode === 'list' ? 'list' : 
                      mode === 'categories' ? 'grid-view' : 
                      'location-on'
                    }
                    size={20}
                    color={viewMode === mode ? colors.white : colors.textSecondary}
                  />
                </TouchableOpacity>
              </Animated.View>
            ))}
          </View>
        </View>
      </Animated.View>

      {/* Content */}
      <View style={styles.content}>
        {viewMode === 'map' && (
          <View style={styles.mapSection}>
            {renderMapView()}
            <View style={styles.mapOverlay}>
              <Button
                title="Refresh Location"
                onPress={getCurrentLocation}
                variant="outline"
                size="small"
                icon={<MaterialIcons name="refresh" size={16} color={colors.primary} />}
              />
            </View>
          </View>
        )}
        {viewMode === 'list' && renderListView()}
        {viewMode === 'categories' && renderCategoriesView()}
        {viewMode === 'location' && renderLocationView()}
      </View>

      {/* Stats */}
      {events && events.length > 0 && (
        <Animated.View 
          style={[styles.quickStats, { backgroundColor: colors.surface }]}
          entering={FadeInUp.delay(800)}
        >
          <Animated.View 
            style={styles.statItem}
            entering={FadeInLeft.delay(900)}
          >
            <MaterialIcons name="event" size={20} color={colors.primary} />
            <Text style={[styles.statNumber, { color: colors.primary }]}>
              {events.length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              Events
            </Text>
          </Animated.View>
          
          <View style={styles.statDivider} />
          
          <Animated.View 
            style={styles.statItem}
            entering={FadeInRight.delay(1000)}
          >
            <MaterialIcons name="schedule" size={20} color={colors.success} />
            <Text style={[styles.statNumber, { color: colors.success }]}>
              {(events || []).filter(e => e.status === 'upcoming').length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              Upcoming
            </Text>
          </Animated.View>

          <View style={styles.statDivider} />
          
          <Animated.View 
            style={styles.statItem}
            entering={FadeInRight.delay(1100)}
          >
            <MaterialIcons name="location-on" size={20} color={colors.secondary} />
            <Text style={[styles.statNumber, { color: colors.secondary }]}>
              {location ? '25km' : '--'}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              Radius
            </Text>
          </Animated.View>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    borderBottomWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  viewModeToggle: {
    flexDirection: 'row',
    borderRadius: BorderRadius.lg,
    padding: Spacing.xs,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  viewModeButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginHorizontal: 2,
  },
  content: {
    flex: 1,
  },
  listContent: {
    padding: Spacing.md,
  },
  categoriesContent: {
    padding: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    marginBottom: Spacing.xs,
  },
  sectionSubtitle: {
    fontSize: Typography.fontSize.md,
    marginBottom: Spacing.lg,
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.md,
  },
  categoriesGrid: {
    marginBottom: Spacing.xl,
  },
  categoryRow: {
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  categoryCard: {
    width: (width - Spacing.lg * 2 - Spacing.md) / 2,
    minHeight: 120,
    position: 'relative',
    overflow: 'hidden',
  },
  categoryCardContent: {
    padding: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 120,
  },
  categoryIconContainer: {
    marginBottom: Spacing.md,
    padding: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  categoryIcon: {
    // No additional margin needed
  },
  categoryName: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    textAlign: 'center',
  },
  categoryAccent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
  },
  featuredSection: {
    marginTop: Spacing.xl,
  },
  trendingSection: {
    marginTop: Spacing.lg,
  },
  featuredHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xxl,
  },
  emptyTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  emptyMessage: {
    fontSize: Typography.fontSize.md,
    textAlign: 'center',
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.md,
  },
  quickStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: Spacing.lg,
    marginHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#E5E7EB',
    marginHorizontal: Spacing.md,
  },
  statNumber: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    marginTop: Spacing.xs,
  },
  statLabel: {
    fontSize: Typography.fontSize.sm,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  mapSection: {
    flex: 1,
    position: 'relative',
  },
  mapContainer: {
    height: MAP_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  map: {
    flex: 1,
  },
  loadingText: {
    marginTop: Spacing.sm,
    fontSize: Typography.fontSize.md,
  },
  mapOverlay: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
  },
  mapPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  placeholderText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    marginTop: Spacing.md,
    textAlign: 'center',
  },
  placeholderSubtext: {
    fontSize: Typography.fontSize.md,
    marginTop: Spacing.sm,
    textAlign: 'center',
  },
  locationText: {
    fontSize: Typography.fontSize.sm,
    marginTop: Spacing.md,
    textAlign: 'center',
  },
  eventsCountText: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.medium,
    marginTop: Spacing.sm,
    textAlign: 'center',
  },
});