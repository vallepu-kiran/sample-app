import React, { useState, useCallback, memo, useRef, useEffect } from 'react';
import {
  View,
  Image,
  StyleSheet,
  ActivityIndicator,
  Text,
  ImageProps,
  ImageSourcePropType,
  Animated,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, Typography, BorderRadius } from '@/constants/Theme';
import { useImageLoader } from '@/hooks/usePerformance';

interface LazyImageProps extends Omit<ImageProps, 'source'> {
  source?: ImageSourcePropType | string;
  placeholder?: React.ReactNode;
  errorComponent?: React.ReactNode;
  fallbackSource?: ImageSourcePropType;
  showLoadingIndicator?: boolean;
  fadeInDuration?: number;
  retryAttempts?: number;
  cachePolicy?: 'memory' | 'disk' | 'none';
  blurhash?: string;
  aspectRatio?: number;
  priority?: 'low' | 'normal' | 'high';
}

export const LazyImage: React.FC<LazyImageProps> = memo(({
  source,
  placeholder,
  errorComponent,
  fallbackSource,
  showLoadingIndicator = true,
  fadeInDuration = 300,
  retryAttempts = 3,
  cachePolicy = 'memory',
  blurhash,
  aspectRatio,
  priority = 'normal',
  style,
  onLoad,
  onError,
  ...props
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const loadStartTime = useRef<number>(0);

  // Get image source URL
  const imageUrl = typeof source === 'string' ? source : 
                   typeof source === 'object' && source && 'uri' in source ? source.uri : 
                   undefined;

  // Use performance image loader hook
  const { isLoaded, error, cachedUrl } = useImageLoader(imageUrl);

  // Handle load completion
  useEffect(() => {
    if (isLoaded && !error) {
      setIsLoading(false);
      setHasError(false);
      
      // Fade in animation
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: fadeInDuration,
        useNativeDriver: true,
      }).start();
      
      // Performance logging
      if (__DEV__ && loadStartTime.current) {
        const loadTime = Date.now() - loadStartTime.current;
        console.log(`[LazyImage] Loaded in ${loadTime}ms: ${imageUrl}`);
      }
    } else if (error) {
      setIsLoading(false);
      setHasError(true);
    }
  }, [isLoaded, error, fadeAnim, fadeInDuration, imageUrl]);

  // Start loading timer
  useEffect(() => {
    if (imageUrl) {
      loadStartTime.current = Date.now();
      setIsLoading(true);
      setHasError(false);
    }
  }, [imageUrl]);

  const handleRetry = useCallback(() => {
    if (retryCount < retryAttempts) {
      setRetryCount(prev => prev + 1);
      setHasError(false);
      setIsLoading(true);
      fadeAnim.setValue(0);
    }
  }, [retryCount, retryAttempts, fadeAnim]);

  const handleImageLoad = useCallback((event: any) => {
    onLoad?.(event);
  }, [onLoad]);

  const handleImageError = useCallback((event: any) => {
    onError?.(event);
    setHasError(true);
    setIsLoading(false);
  }, [onError]);

  // Calculate container style with aspect ratio
  const containerStyle = [
    styles.container,
    style,
    aspectRatio && { aspectRatio },
  ].filter(Boolean);

  // Render placeholder
  const renderPlaceholder = () => {
    if (placeholder) {
      return placeholder;
    }

    return (
      <View style={[styles.placeholder, { backgroundColor: colors.surface }]}>
        {showLoadingIndicator && isLoading && (
          <ActivityIndicator
            size="small"
            color={colors.primary}
            style={styles.loadingIndicator}
          />
        )}
        {!isLoading && !hasError && (
          <MaterialIcons
            name="image"
            size={24}
            color={colors.textMuted}
          />
        )}
      </View>
    );
  };

  // Render error state
  const renderError = () => {
    if (errorComponent) {
      return errorComponent;
    }

    return (
      <View style={[styles.errorContainer, { backgroundColor: colors.surface }]}>
        <MaterialIcons
          name="broken-image"
          size={24}
          color={colors.error}
          style={styles.errorIcon}
        />
        <Text style={[styles.errorText, { color: colors.textMuted }]}>
          Failed to load image
        </Text>
        {retryCount < retryAttempts && (
          <Text
            style={[styles.retryText, { color: colors.primary }]}
            onPress={handleRetry}
          >
            Tap to retry
          </Text>
        )}
      </View>
    );
  };

  // Render the actual image
  const renderImage = () => {
    const imageSource: ImageSourcePropType | undefined = cachedUrl ? { uri: cachedUrl } : 
                       fallbackSource ? fallbackSource :
                       typeof source === 'string' ? { uri: source } : source;

    if (!imageSource) {
      return renderPlaceholder();
    }

    // Extract and separate shadow styles from regular styles
    const flatStyle = Array.isArray(style) ? 
      style.reduce((acc, curr) => {
        if (curr && typeof curr === 'object' && !Array.isArray(curr)) {
          return { ...acc, ...(curr as any) };
        }
        return acc;
      }, {} as any) : 
      (style || {} as any);
    
    const {
      shadowColor,
      shadowOffset,
      shadowOpacity,
      shadowRadius,
      elevation,
      ...imageStyle
    } = flatStyle as any;

    const shadowStyle = {
      ...(shadowColor && typeof shadowColor === 'string' && { shadowColor }),
      ...(shadowOffset && typeof shadowOffset === 'object' && shadowOffset.width !== undefined && shadowOffset.height !== undefined && { shadowOffset }),
      ...(shadowOpacity && typeof shadowOpacity === 'number' && { shadowOpacity }),
      ...(shadowRadius && typeof shadowRadius === 'number' && { shadowRadius }),
      ...(elevation && typeof elevation === 'number' && { elevation }),
    };

    const hasShadow = Object.keys(shadowStyle).length > 0;

    return (
      <Animated.View style={[
        styles.imageContainer, 
        { opacity: fadeAnim },
        hasShadow && shadowStyle
      ]}>
        <Image
          {...props}
          source={imageSource}
          style={[styles.image, imageStyle]}
          onLoad={handleImageLoad}
          onError={handleImageError}
          resizeMode={props.resizeMode || 'cover'}
        />
      </Animated.View>
    );
  };

  return (
    <View style={containerStyle as any}>
      {/* Background placeholder */}
      {(isLoading || hasError) && renderPlaceholder()}
      
      {/* Error state */}
      {hasError && renderError()}
      
      {/* Main image */}
      {!hasError && renderImage()}
    </View>
  );
});

// Progressive image loading component
interface ProgressiveImageProps extends LazyImageProps {
  lowResSource?: ImageSourcePropType;
  highResSource?: ImageSourcePropType;
}

export const ProgressiveImage: React.FC<ProgressiveImageProps> = memo(({
  lowResSource,
  highResSource,
  source,
  ...props
}) => {
  const [highResLoaded, setHighResLoaded] = useState(false);
  const highResOpacity = useRef(new Animated.Value(0)).current;

  const handleHighResLoad = useCallback(() => {
    setHighResLoaded(true);
    Animated.timing(highResOpacity, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [highResOpacity]);

  const finalHighResSource = highResSource || source;

  return (
    <View style={styles.progressiveContainer}>
      {/* Low resolution image */}
      {lowResSource && (
        <LazyImage
          {...props}
          source={lowResSource}
          style={[props.style, styles.progressiveImage]}
          fadeInDuration={150}
        />
      )}
      
      {/* High resolution image */}
      {finalHighResSource && (
        <Animated.View
          style={[
            styles.progressiveImage,
            styles.progressiveHighRes,
            { opacity: highResOpacity },
          ]}
        >
          <LazyImage
            {...props}
            source={finalHighResSource}
            onLoad={handleHighResLoad}
            fadeInDuration={0} // Controlled by progressive animation
          />
        </Animated.View>
      )}
    </View>
  );
});

// Cached image component with memory management
interface CachedImageProps extends LazyImageProps {
  cacheKey?: string;
  maxCacheSize?: number;
}

const imageCache = new Map<string, string>();
let cacheSize = 0;
const MAX_CACHE_SIZE = 50 * 1024 * 1024; // 50MB

export const CachedImage: React.FC<CachedImageProps> = memo(({
  source,
  cacheKey,
  maxCacheSize = MAX_CACHE_SIZE,
  ...props
}) => {
  const [cachedSource, setCachedSource] = useState<ImageSourcePropType | undefined>(
    typeof source === 'string' ? { uri: source } : source
  );

  useEffect(() => {
    const imageUrl = typeof source === 'string' ? source : 
                     typeof source === 'object' && source && 'uri' in source ? source.uri : 
                     undefined;

    if (!imageUrl || !cacheKey) {
      setCachedSource(typeof source === 'string' ? { uri: source } : source);
      return;
    }

    // Check if image is already cached
    const cached = imageCache.get(cacheKey);
    if (cached) {
      setCachedSource({ uri: cached });
      return;
    }

    // Cache management (simple LRU-style cleanup)
    if (cacheSize > maxCacheSize) {
      const keysToDelete = Array.from(imageCache.keys()).slice(0, Math.floor(imageCache.size / 2));
      keysToDelete.forEach(key => {
        imageCache.delete(key);
      });
      cacheSize = cacheSize / 2; // Rough estimate
    }

    // Add to cache
    imageCache.set(cacheKey, imageUrl);
    cacheSize += imageUrl.length; // Rough size estimate
    setCachedSource(typeof source === 'string' ? { uri: source } : source);
  }, [source, cacheKey, maxCacheSize]);

  return <LazyImage {...props} source={cachedSource} />;
});

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  imageContainer: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  image: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 100,
  },
  loadingIndicator: {
    marginBottom: Spacing.sm,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.md,
    minHeight: 100,
  },
  errorIcon: {
    marginBottom: Spacing.sm,
  },
  errorText: {
    fontSize: Typography.fontSize.sm,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  retryText: {
    fontSize: Typography.fontSize.sm,
    textDecorationLine: 'underline',
  },
  progressiveContainer: {
    flex: 1,
    position: 'relative',
  },
  progressiveImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  progressiveHighRes: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});