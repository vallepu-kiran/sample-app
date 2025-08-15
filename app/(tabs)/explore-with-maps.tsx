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
import { MapView, MapMarker, PROVIDER_GOOGLE } from '@/components/maps';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, Typography, BorderRadius } from '@/constants/Theme';
import { AppDispatch, RootState } from '@/store';
import { fetchEvents, Event } from '@/store/slices/eventSlice';
import { EventCard } from '@/components/events/EventCard';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

const { width, height } = Dimensions.get('window');
const MAP_HEIGHT = height * 0.4;

type ViewMode = 'map' | 'list' | 'categories';

const POPULAR_CATEGORIES = [
  { name: 'Music', icon: 'music-note', color: '#FF6B6B' },
  { name: 'Food', icon: 'restaurant', color: '#4ECDC4' },
  { name: 'Sports', icon: 'sports-soccer', color: '#45B7D1' },
  { name: 'Technology', icon: 'computer', color: '#96CEB4' },
  { name: 'Art', icon: 'palette', color: '#FFEAA7' },
  { name: 'Business', icon: 'business', color: '#DDA0DD' },
  { name: 'Health', icon: 'favorite', color: '#98D8C8' },
  { name: 'Education', icon: 'school', color: '#F7DC6F' },
];

export default function ExploreScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { events, isLoading } = useSelector((state: RootState) => state.events);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [viewMode, setViewMode] = useState<ViewMode>('map');
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [nearbyEvents, setNearbyEvents] = useState<Event[]>([]);

  useEffect(() => {
    getCurrentLocation();
  }, []);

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
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
        showsUserLocation
        showsMyLocationButton
      >
        {(events || [])
          .filter(event => event.latitude && event.longitude)
          .map(event => (
            <MapMarker
              key={event.id}
              coordinate={{
                latitude: event.latitude!,
                longitude: event.longitude!,
              }}
              title={event.title}
              description={event.location}
            />
          ))}
      </MapView>
    );
  };

  const renderCategoryCard = ({ item }: { item: typeof POPULAR_CATEGORIES[0] }) => (
    <TouchableOpacity
      style={[styles.categoryCard, { backgroundColor: item.color + '20' }]}
      onPress={() => handleCategoryPress(item.name)}
    >
      <MaterialIcons
        name={item.icon as any}
        size={32}
        color={item.color}
        style={styles.categoryIcon}
      />
      <Text style={[styles.categoryName, { color: colors.text }]}>
        {item.name}
      </Text>
    </TouchableOpacity>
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
            No events found nearby
          </Text>
          <Text style={[styles.emptyMessage, { color: colors.textSecondary }]}>
            Try exploring different categories or check back later
          </Text>
        </View>
      )}
    />
  );

  const renderCategoriesView = () => (
    <ScrollView
      contentContainerStyle={styles.categoriesContent}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        Popular Categories
      </Text>
      
      <FlatList
        data={POPULAR_CATEGORIES}
        renderItem={renderCategoryCard}
        keyExtractor={(item) => item.name}
        numColumns={2}
        scrollEnabled={false}
        columnWrapperStyle={styles.categoryRow}
        contentContainerStyle={styles.categoriesGrid}
      />

      <Card style={styles.trendingSection}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Trending Near You
        </Text>
        {(events || []).slice(0, 3).map(event => (
          <EventCard key={event.id} event={event} />
        ))}
      </Card>
    </ScrollView>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Explore Events
        </Text>
        
        <View style={styles.viewModeToggle}>
          {(['map', 'list', 'categories'] as ViewMode[]).map(mode => (
            <TouchableOpacity
              key={mode}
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
                  mode === 'list' ? 'list' : 'grid-view'
                }
                size={20}
                color={viewMode === mode ? colors.white : colors.textSecondary}
              />
            </TouchableOpacity>
          ))}
        </View>
      </View>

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
      </View>

      {/* Quick Stats */}
      {events && events.length > 0 && (
        <View style={[styles.quickStats, { backgroundColor: colors.surface }]}>
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: colors.primary }]}>
              {events ? events.length : 0}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              Events
            </Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: colors.success }]}>
              {events ? (events || []).filter(e => e.status === 'upcoming').length : 0}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              Upcoming
            </Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: colors.secondary }]}>
              {location ? '25km' : '--'}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              Radius
            </Text>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
  },
  viewModeToggle: {
    flexDirection: 'row',
    backgroundColor: Colors.light.surface,
    borderRadius: BorderRadius.md,
    padding: 2,
  },
  viewModeButton: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    marginHorizontal: 1,
  },
  content: {
    flex: 1,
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
  listContent: {
    padding: Spacing.md,
  },
  categoriesContent: {
    padding: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    marginBottom: Spacing.md,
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
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
  },
  categoryIcon: {
    marginBottom: Spacing.sm,
  },
  categoryName: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.medium,
    textAlign: 'center',
  },
  trendingSection: {
    marginTop: Spacing.lg,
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
    paddingVertical: Spacing.md,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
  },
  statLabel: {
    fontSize: Typography.fontSize.sm,
    marginTop: 2,
  },
});
