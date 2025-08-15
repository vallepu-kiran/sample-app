import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Typography, Spacing } from '@/constants/Theme';

interface MapProps {
  style?: any;
  initialRegion: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
  showsUserLocation?: boolean;
  showsMyLocationButton?: boolean;
  children?: React.ReactNode;
}

interface MarkerProps {
  coordinate: {
    latitude: number;
    longitude: number;
  };
  title?: string;
  description?: string;
}

export const MapView: React.FC<MapProps> = ({ style }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <View style={[styles.webMapContainer, { backgroundColor: colors.surface }, style]}>
      <MaterialIcons name="map" size={64} color={colors.textMuted} />
      <Text style={[styles.webMapTitle, { color: colors.text }]}>
        Map View
      </Text>
      <Text style={[styles.webMapSubtitle, { color: colors.textSecondary }]}>
        Interactive maps are available on mobile devices
      </Text>
      <Text style={[styles.webMapHint, { color: colors.textMuted }]}>
        Use the list or categories view to explore events
      </Text>
    </View>
  );
};

export const MapMarker: React.FC<MarkerProps> = () => {
  return null; // No-op for web
};

// Mock PROVIDER_GOOGLE for web compatibility
export const PROVIDER_GOOGLE = 'google';

const styles = StyleSheet.create({
  webMapContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  webMapTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  webMapSubtitle: {
    fontSize: Typography.fontSize.md,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  webMapHint: {
    fontSize: Typography.fontSize.sm,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});