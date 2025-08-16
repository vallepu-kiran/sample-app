import React from 'react';
import { View, ViewStyle, ImageStyle } from 'react-native';
import { Image } from 'expo-image';

interface SafeImageProps {
  source: any;
  style?: ImageStyle | ViewStyle;
  contentFit?: 'cover' | 'contain' | 'fill' | 'scale-down' | 'none';
  placeholder?: any;
  onLoad?: () => void;
  onError?: () => void;
  transition?: number;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  source,
  style,
  contentFit = 'cover',
  placeholder,
  onLoad,
  onError,
  transition = 300,
}) => {
  // Extract shadow properties from style to apply to wrapper
  const styleArray = Array.isArray(style) ? style : [style];
  const flatStyle = styleArray.reduce((acc, curr) => ({ ...acc, ...curr }), {});
  
  const {
    shadowColor,
    shadowOffset,
    shadowOpacity,
    shadowRadius,
    elevation,
    ...imageStyle
  } = flatStyle as any;

  const shadowStyle = {
    ...(shadowColor && { shadowColor }),
    ...(shadowOffset && { shadowOffset }),
    ...(shadowOpacity && { shadowOpacity }),
    ...(shadowRadius && { shadowRadius }),
    ...(elevation && { elevation }),
  };

  const hasShadow = Object.keys(shadowStyle).length > 0;

  if (hasShadow) {
    // Wrap in View if shadow styles are present
    return (
      <View style={[shadowStyle, { overflow: 'hidden' }]}>
        <Image
          source={source}
          style={[imageStyle, { flex: 1 }]}
          contentFit={contentFit}
          placeholder={placeholder}
          onLoad={onLoad}
          onError={onError}
          transition={transition}
        />
      </View>
    );
  }

  // Direct Image if no shadow styles
  return (
    <Image
      source={source}
      style={imageStyle}
      contentFit={contentFit}
      placeholder={placeholder}
      onLoad={onLoad}
      onError={onError}
      transition={transition}
    />
  );
};