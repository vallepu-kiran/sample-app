import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import Animated, { FadeInDown, FadeInUp, SlideInLeft } from 'react-native-reanimated';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '@/constants/Theme';
import { Event } from '@/store/slices/eventSlice';
import { EventCard } from './EventCard';
import { AnimatedCard } from '@/components/ui/AnimatedCard';
import { AnimatedButton } from '@/components/ui/AnimatedButton';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

interface LocationBasedEventsProps {
  events: Event[];
  onLocationSelect: (location: { latitude: number; longitude: number; address: string }) => void;
}

interface LocationInfo {
  latitude: number;
  longitude: number;
  address: string;
  city: string;
  region: string;
}

export const LocationBasedEvents: React.FC<LocationBasedEventsProps> = ({
  events,
  onLocationSelect,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [currentLocation, setCurrentLocation] = useState<LocationInfo | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [showLocationPicker, setShowLocationPicker] = useState(false);

  const [selectedRadius, setSelectedRadius] = useState(10); // km
  const radiusOptions = [5, 10, 25, 50, 100];

  const getCurrentLocation = async () => {
    setLocationLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Location Permission',
          'Please enable location services to find nearby events.',
          [{ text: 'OK' }]
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const [geocoded] = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      const locationInfo: LocationInfo = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        address: `${geocoded.street} ${geocoded.streetNumber}`.trim(),
        city: geocoded.city || 'Unknown City',
        region: geocoded.region || '',
      };

      setCurrentLocation(locationInfo);
      onLocationSelect({
        latitude: locationInfo.latitude,
        longitude: locationInfo.longitude,
        address: `${locationInfo.city}, ${locationInfo.region}`,
      });
    } catch (error) {
      Alert.alert('Error', 'Unable to get your current location. Please try again.');
    } finally {
      setLocationLoading(false);
    }
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Radius of the Earth in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const nearbyEvents = currentLocation 
    ? events.filter(event => {
        if (!event.latitude || !event.longitude) return false;
        const distance = calculateDistance(
          currentLocation.latitude,
          currentLocation.longitude,
          event.latitude,
          event.longitude
        );
        return distance <= selectedRadius;
      }).sort((a, b) => {
        const distanceA = calculateDistance(
          currentLocation.latitude,
          currentLocation.longitude,
          a.latitude!,
          a.longitude!
        );
        const distanceB = calculateDistance(
          currentLocation.latitude,
          currentLocation.longitude,
          b.latitude!,
          b.longitude!
        );
        return distanceA - distanceB;
      })
    : events;

  const renderRadiusSelector = () => (
    <Animated.View 
      style={styles.radiusSelector}
      entering={FadeInUp.delay(400)}
    >
      <Text style={[styles.radiusLabel, { color: colors.text }]}>
        Search radius
      </Text>
      <View style={styles.radiusOptions}>
        {radiusOptions.map((radius, index) => (
          <Animated.View
            key={radius}
            entering={FadeInDown.delay(500 + index * 50)}
          >
            <TouchableOpacity
              style={[
                styles.radiusOption,
                {
                  backgroundColor: selectedRadius === radius ? colors.primary : colors.surface,
                  borderColor: selectedRadius === radius ? colors.primary : colors.border,
                }
              ]}
              onPress={() => setSelectedRadius(radius)}
            >
              <Text style={[
                styles.radiusText,
                { color: selectedRadius === radius ? colors.white : colors.text }
              ]}>
                {radius}km
              </Text>
            </TouchableOpacity>
          </Animated.View>
        ))}
      </View>
    </Animated.View>
  );

  const renderLocationHeader = () => (
    <Animated.View 
      style={styles.locationHeader}
      entering={SlideInLeft.duration(600)}
    >
      <AnimatedCard style={styles.locationCard} variant="elevated">
        <View style={styles.locationContent}>
          <MaterialIcons name="location-on" size={24} color={colors.primary} />
          <View style={styles.locationInfo}>
            {currentLocation ? (
              <>
                <Text style={[styles.locationTitle, { color: colors.text }]}>
                  {currentLocation.city}
                </Text>
                <Text style={[styles.locationSubtitle, { color: colors.textSecondary }]}>
                  {currentLocation.region}
                </Text>
              </>
            ) : (
              <>
                <Text style={[styles.locationTitle, { color: colors.text }]}>
                  Location Services
                </Text>
                <Text style={[styles.locationSubtitle, { color: colors.textSecondary }]}>
                  Enable to find nearby events
                </Text>
              </>
            )}
          </View>
          <AnimatedButton
            title={locationLoading ? "" : currentLocation ? "Update" : "Enable"}
            onPress={getCurrentLocation}
            loading={locationLoading}
            variant={currentLocation ? "outline" : "primary"}
            size="small"
            icon={!locationLoading ? (
              <MaterialIcons 
                name={currentLocation ? "my-location" : "location-searching"} 
                size={16} 
                color={currentLocation ? colors.primary : colors.white} 
              />
            ) : undefined}
            animationType="pulse"
          />
        </View>
      </AnimatedCard>
    </Animated.View>
  );

  const renderEventWithDistance = ({ item, index }: { item: Event; index: number }) => {
    let distance = null;
    if (currentLocation && item.latitude && item.longitude) {
      distance = calculateDistance(
        currentLocation.latitude,
        currentLocation.longitude,
        item.latitude,
        item.longitude
      );
    }

    return (
      <Animated.View 
        entering={FadeInDown.delay(index * 100)}
        style={styles.eventItemContainer}
      >
        <View style={styles.eventContent}>
          <EventCard event={item} />
          {distance !== null && (
            <View style={[styles.distanceBadge, { backgroundColor: colors.primary }]}>
              <MaterialIcons name="place" size={12} color={colors.white} />
              <Text style={[styles.distanceText, { color: colors.white }]}>
                {distance.toFixed(1)}km
              </Text>
            </View>
          )}
        </View>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      {renderLocationHeader()}
      
      {currentLocation && renderRadiusSelector()}

      <View style={styles.eventsSection}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {currentLocation ? `Nearby Events (${nearbyEvents.length})` : 'All Events'}
        </Text>
        
        <FlatList
          data={nearbyEvents}
          renderItem={renderEventWithDistance}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.eventsList}
          ListEmptyComponent={() => (
            <Animated.View 
              style={styles.emptyContainer}
              entering={FadeInUp.delay(300)}
            >
              <MaterialIcons name="location-off" size={64} color={colors.textMuted} />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                No Events Found
              </Text>
              <Text style={[styles.emptyMessage, { color: colors.textSecondary }]}>
                {currentLocation 
                  ? `Try increasing the search radius or check back later for new events in ${currentLocation.city}.`
                  : 'Enable location services to discover events happening near you.'
                }
              </Text>
            </Animated.View>
          )}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  locationHeader: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
  },
  locationCard: {
    padding: Spacing.lg,
  },
  locationContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  locationTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
  },
  locationSubtitle: {
    fontSize: Typography.fontSize.sm,
    marginTop: 2,
  },
  radiusSelector: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
  },
  radiusLabel: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    marginBottom: Spacing.sm,
  },
  radiusOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  radiusOption: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    minWidth: 60,
    alignItems: 'center',
  },
  radiusText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
  },
  eventsSection: {
    flex: 1,
    paddingHorizontal: Spacing.md,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    marginBottom: Spacing.md,
  },
  eventsList: {
    paddingBottom: Spacing.xl,
  },
  eventItemContainer: {
    marginBottom: Spacing.md,
  },
  eventContent: {
    position: 'relative',
  },
  distanceBadge: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  distanceText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.semibold,
    marginLeft: 2,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.xl,
  },
  emptyTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  emptyMessage: {
    fontSize: Typography.fontSize.md,
    textAlign: 'center',
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.md,
  },
});