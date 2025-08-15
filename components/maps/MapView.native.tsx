import React from 'react';
import { StyleSheet } from 'react-native';
import MapViewComponent, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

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

export const MapView: React.FC<MapProps> = ({
  style,
  initialRegion,
  showsUserLocation,
  showsMyLocationButton,
  children,
}) => {
  return (
    <MapViewComponent
      style={style}
      provider={PROVIDER_GOOGLE}
      initialRegion={initialRegion}
      showsUserLocation={showsUserLocation}
      showsMyLocationButton={showsMyLocationButton}
    >
      {children}
    </MapViewComponent>
  );
};

export const MapMarker: React.FC<MarkerProps> = ({
  coordinate,
  title,
  description,
}) => {
  return (
    <Marker
      coordinate={coordinate}
      title={title}
      description={description}
    />
  );
};

export { PROVIDER_GOOGLE };