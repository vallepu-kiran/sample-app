import { useCallback, useEffect, useRef, useState } from 'react';
import { InteractionManager, AppState } from 'react-native';

// Performance monitoring hook
export const usePerformanceMonitor = () => {
  const [metrics, setMetrics] = useState({
    renderTime: 0,
    memoryUsage: 0,
    interactionTime: 0,
  });

  const startTime = useRef<number>(Date.now());
  const interactionStartTime = useRef<number>(0);

  useEffect(() => {
    const measureRenderTime = () => {
      const renderTime = Date.now() - startTime.current;
      setMetrics(prev => ({ ...prev, renderTime }));
    };

    // Measure render completion
    InteractionManager.runAfterInteractions(measureRenderTime);

    // Monitor memory usage (if available)
    if (__DEV__ && (global as any).performance?.memory) {
      const memory = (global as any).performance.memory;
      setMetrics(prev => ({
        ...prev,
        memoryUsage: memory.usedJSHeapSize / 1024 / 1024, // MB
      }));
    }
  }, []);

  const startInteraction = useCallback(() => {
    interactionStartTime.current = Date.now();
  }, []);

  const endInteraction = useCallback(() => {
    const interactionTime = Date.now() - interactionStartTime.current;
    setMetrics(prev => ({ ...prev, interactionTime }));
  }, []);

  return {
    metrics,
    startInteraction,
    endInteraction,
  };
};

// Debounced callback hook for performance
export const useDebounce = <T extends (...args: any[]) => any>(
  callback: T,
  delay: number,
  deps: React.DependencyList = []
): T => {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const debouncedCallback = useCallback(
    (...args: Parameters<T>) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      
      timeoutRef.current = setTimeout(() => {
        callback(...args);
      }, delay) as ReturnType<typeof setTimeout>;
    },
    [callback, delay, ...deps]
  ) as T;

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return debouncedCallback;
};

// Throttled callback hook for performance
export const useThrottle = <T extends (...args: any[]) => any>(
  callback: T,
  delay: number,
  deps: React.DependencyList = []
): T => {
  const lastCallRef = useRef<number>(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const throttledCallback = useCallback(
    (...args: Parameters<T>) => {
      const now = Date.now();
      const timeSinceLastCall = now - lastCallRef.current;

      if (timeSinceLastCall >= delay) {
        lastCallRef.current = now;
        callback(...args);
      } else {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        
        timeoutRef.current = setTimeout(() => {
          lastCallRef.current = Date.now();
          callback(...args);
        }, delay - timeSinceLastCall) as ReturnType<typeof setTimeout>;
      }
    },
    [callback, delay, ...deps]
  ) as T;

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return throttledCallback;
};

// Hook for lazy component loading
export const useLazyComponent = <T>(
  importFunc: () => Promise<{ default: T }>,
  fallback?: React.ComponentType
) => {
  const [Component, setComponent] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let mounted = true;

    const loadComponent = async () => {
      try {
        setIsLoading(true);
        const module = await importFunc();
        
        if (mounted) {
          setComponent(module.default);
          setError(null);
        }
      } catch (err) {
        if (mounted) {
          setError(err as Error);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    loadComponent();

    return () => {
      mounted = false;
    };
  }, []);

  return {
    Component,
    isLoading,
    error,
    Fallback: fallback,
  };
};

// Hook for background task management
export const useBackgroundTask = () => {
  const [isActive, setIsActive] = useState(true);
  const tasksRef = useRef<Set<() => void>>(new Set());

  useEffect(() => {
    const handleAppStateChange = (nextAppState: string) => {
      const wasActive = isActive;
      const isNowActive = nextAppState === 'active';
      
      setIsActive(isNowActive);

      // If app becomes inactive, pause background tasks
      if (wasActive && !isNowActive) {
        tasksRef.current.forEach(pauseTask => pauseTask());
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription?.remove();
    };
  }, [isActive]);

  const registerTask = useCallback((pauseCallback: () => void) => {
    tasksRef.current.add(pauseCallback);
    
    return () => {
      tasksRef.current.delete(pauseCallback);
    };
  }, []);

  return {
    isActive,
    registerTask,
  };
};

// Hook for optimized list item rendering
export const useOptimizedListItem = (index: number, data: any) => {
  const [isVisible, setIsVisible] = useState(false);
  const observerRef = useRef<IntersectionObserver | undefined>(undefined);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.IntersectionObserver) {
      observerRef.current = new IntersectionObserver(
        ([entry]) => {
          setIsVisible(entry.isIntersecting);
        },
        {
          threshold: 0.1,
          rootMargin: '50px',
        }
      );
    } else {
      // Fallback for environments without IntersectionObserver
      setIsVisible(true);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, []);

  const itemRef = useCallback((node: HTMLElement | null) => {
    if (observerRef.current) {
      if (node) {
        observerRef.current.observe(node);
      } else {
        observerRef.current.disconnect();
      }
    }
  }, []);

  return {
    isVisible,
    itemRef,
  };
};

// Hook for memory-efficient image loading
export const useImageLoader = (imageUrl?: string) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cachedUrl, setCachedUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!imageUrl) {
      setIsLoaded(false);
      setError(null);
      setCachedUrl(null);
      return;
    }

    // Reset state when URL changes
    setIsLoaded(false);
    setError(null);

    // Preload image
    const img = new Image();
    
    img.onload = () => {
      setIsLoaded(true);
      setCachedUrl(imageUrl);
      setError(null);
    };
    
    img.onerror = () => {
      setError('Failed to load image');
      setIsLoaded(false);
    };
    
    img.src = imageUrl;

    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [imageUrl]);

  return {
    isLoaded,
    error,
    cachedUrl,
  };
};

// Hook for state cleanup on unmount
export const useStateCleanup = (cleanupFunction: () => void) => {
  useEffect(() => {
    return cleanupFunction;
  }, []);
};

// Hook for measuring component performance
export const useComponentPerformance = (componentName: string) => {
  const renderStartTime = useRef<number | undefined>(undefined);
  const renderCount = useRef<number>(0);

  useEffect(() => {
    renderStartTime.current = performance.now();
    renderCount.current += 1;
  });

  useEffect(() => {
    if (renderStartTime.current) {
      const renderTime = performance.now() - renderStartTime.current;
      
      if (__DEV__) {
        console.log(
          `[Performance] ${componentName} - Render #${renderCount.current}: ${renderTime.toFixed(2)}ms`
        );
        
        if (renderTime > 16) {
          console.warn(
            `[Performance Warning] ${componentName} render took ${renderTime.toFixed(2)}ms (>16ms)`
          );
        }
      }
    }
  });

  return {
    renderCount: renderCount.current,
  };
};