import React from 'react';
import { InteractionManager, Dimensions } from 'react-native';

// Screen dimensions for responsive optimizations
export const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Utility to run expensive operations after interactions
export const runAfterInteractions = (callback: () => void, delay = 0): Promise<void> => {
  return new Promise((resolve) => {
    InteractionManager.runAfterInteractions(() => {
      if (delay > 0) {
        setTimeout(() => {
          callback();
          resolve();
        }, delay);
      } else {
        callback();
        resolve();
      }
    });
  });
};

// Debounce function for performance optimization
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
  immediate = false
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | number | null = null;
  
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      if (!immediate) func(...args);
    };
    
    const callNow = immediate && !timeout;
    
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(later, wait);
    
    if (callNow) func(...args);
  };
}

// Throttle function for performance optimization
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  
  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

// Memoization utility for expensive calculations
export function memoize<T extends (...args: any[]) => any>(
  fn: T,
  keyGenerator?: (...args: Parameters<T>) => string
): T {
  const cache = new Map<string, ReturnType<T>>();
  
  return ((...args: Parameters<T>): ReturnType<T> => {
    const key = keyGenerator ? keyGenerator(...args) : JSON.stringify(args);
    
    if (cache.has(key)) {
      return cache.get(key)!;
    }
    
    const result = fn(...args);
    cache.set(key, result);
    
    // Prevent memory leaks by limiting cache size
    if (cache.size > 100) {
      const firstKey = cache.keys().next().value;
      if (firstKey !== undefined) {
        cache.delete(firstKey);
      }
    }
    
    return result;
  }) as T;
}

// LRU Cache implementation for better memory management
export class LRUCache<K, V> {
  private capacity: number;
  private cache: Map<K, V>;

  constructor(capacity: number) {
    this.capacity = capacity;
    this.cache = new Map();
  }

  get(key: K): V | undefined {
    if (this.cache.has(key)) {
      // Move to end (most recently used)
      const value = this.cache.get(key)!;
      this.cache.delete(key);
      this.cache.set(key, value);
      return value;
    }
    return undefined;
  }

  set(key: K, value: V): void {
    if (this.cache.has(key)) {
      // Update existing
      this.cache.delete(key);
    } else if (this.cache.size >= this.capacity) {
      // Remove least recently used
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== undefined) {
        this.cache.delete(firstKey);
      }
    }
    
    this.cache.set(key, value);
  }

  has(key: K): boolean {
    return this.cache.has(key);
  }

  delete(key: K): boolean {
    return this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  get size(): number {
    return this.cache.size;
  }
}

// Image optimization utilities
export const ImageOptimization = {
  // Calculate optimal image dimensions for screen
  getOptimalImageSize: (
    originalWidth: number,
    originalHeight: number,
    maxWidth: number = SCREEN_WIDTH,
    maxHeight: number = SCREEN_HEIGHT
  ) => {
    const aspectRatio = originalWidth / originalHeight;
    
    let width = originalWidth;
    let height = originalHeight;
    
    if (width > maxWidth) {
      width = maxWidth;
      height = width / aspectRatio;
    }
    
    if (height > maxHeight) {
      height = maxHeight;
      width = height * aspectRatio;
    }
    
    return { width: Math.round(width), height: Math.round(height) };
  },

  // Generate responsive image URLs
  generateImageUrl: (
    baseUrl: string,
    width: number,
    height: number,
    quality = 80
  ) => {
    // This would integrate with your image CDN
    return `${baseUrl}?w=${width}&h=${height}&q=${quality}&f=auto`;
  },

  // Preload critical images
  preloadImages: async (imageUrls: string[]) => {
    const promises = imageUrls.map(url => {
      return new Promise<void>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve();
        img.onerror = () => reject(new Error(`Failed to load ${url}`));
        img.src = url;
      });
    });

    try {
      await Promise.all(promises);
    } catch (error) {
      console.warn('Some images failed to preload:', error);
    }
  },
};

// List optimization utilities
export const ListOptimization = {
  // Calculate optimal window size based on screen
  getOptimalWindowSize: (itemHeight: number) => {
    const visibleItems = Math.ceil(SCREEN_HEIGHT / itemHeight);
    return Math.max(visibleItems * 2, 10);
  },

  // Calculate optimal initial render count
  getOptimalInitialRender: (itemHeight: number) => {
    const visibleItems = Math.ceil(SCREEN_HEIGHT / itemHeight);
    return Math.max(visibleItems + 2, 5);
  },

  // Chunk large arrays for better performance
  chunkArray: <T>(array: T[], chunkSize: number): T[][] => {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += chunkSize) {
      chunks.push(array.slice(i, i + chunkSize));
    }
    return chunks;
  },

  // Virtual scrolling calculations
  calculateVisibleRange: (
    scrollOffset: number,
    itemHeight: number,
    containerHeight: number,
    totalItems: number
  ) => {
    const startIndex = Math.floor(scrollOffset / itemHeight);
    const endIndex = Math.min(
      startIndex + Math.ceil(containerHeight / itemHeight) + 1,
      totalItems - 1
    );

    return {
      startIndex: Math.max(0, startIndex - 2), // Add buffer
      endIndex: Math.min(totalItems - 1, endIndex + 2), // Add buffer
    };
  },
};

// Animation optimization utilities
export const AnimationOptimization = {
  // Get optimal animation duration based on distance
  getOptimalDuration: (distance: number, minDuration = 200, maxDuration = 500) => {
    const normalized = Math.min(distance / 1000, 1);
    return minDuration + (maxDuration - minDuration) * normalized;
  },

  // Spring animation configs for better performance
  springConfigs: {
    gentle: { tension: 120, friction: 14 },
    wobbly: { tension: 180, friction: 12 },
    stiff: { tension: 200, friction: 26 },
    slow: { tension: 280, friction: 60 },
  },

  // Timing animation configs
  timingConfigs: {
    fast: { duration: 200 },
    normal: { duration: 300 },
    slow: { duration: 500 },
  },
};

// Memory management utilities
export const MemoryManagement = {
  // Simple memory usage checker (web only)
  getMemoryUsage: () => {
    if (typeof window !== 'undefined' && (window as any).performance?.memory) {
      const memory = (window as any).performance.memory;
      return {
        used: memory.usedJSHeapSize / 1024 / 1024, // MB
        total: memory.totalJSHeapSize / 1024 / 1024, // MB
        limit: memory.jsHeapSizeLimit / 1024 / 1024, // MB
      };
    }
    return null;
  },

  // Force garbage collection (development only)
  forceGC: () => {
    if (__DEV__ && typeof window !== 'undefined' && (window as any).gc) {
      (window as any).gc();
    }
  },

  // Clean up event listeners
  createCleanupHelper: () => {
    const listeners: (() => void)[] = [];
    
    return {
      add: (cleanup: () => void) => {
        listeners.push(cleanup);
      },
      
      cleanup: () => {
        listeners.forEach(fn => {
          try {
            fn();
          } catch (error) {
            console.warn('Cleanup function failed:', error);
          }
        });
        listeners.length = 0;
      },
    };
  },
};

// Performance measurement utilities
export const Performance = {
  // Measure function execution time
  measure: <T extends (...args: any[]) => any>(
    fn: T,
    name?: string
  ): T => {
    return ((...args: Parameters<T>): ReturnType<T> => {
      const start = performance.now();
      const result = fn(...args);
      const end = performance.now();
      
      if (__DEV__) {
        console.log(`[Performance] ${name || fn.name}: ${(end - start).toFixed(2)}ms`);
      }
      
      return result;
    }) as T;
  },

  // Mark performance points
  mark: (name: string) => {
    if (typeof performance !== 'undefined' && performance.mark) {
      performance.mark(name);
    }
  },

  // Measure between marks
  measureBetween: (startMark: string, endMark: string, measureName?: string) => {
    if (typeof performance !== 'undefined' && performance.measure) {
      const name = measureName || `${startMark}-to-${endMark}`;
      performance.measure(name, startMark, endMark);
      
      if (__DEV__) {
        const entries = performance.getEntriesByName(name);
        if (entries.length > 0) {
          console.log(`[Performance] ${name}: ${entries[0].duration.toFixed(2)}ms`);
        }
      }
    }
  },

  // Clear performance marks and measures
  clear: () => {
    if (typeof performance !== 'undefined') {
      performance.clearMarks?.();
      performance.clearMeasures?.();
    }
  },
};

// Bundle splitting helpers
export const BundleOptimization = {
  // Lazy load components
  lazy: <T extends React.ComponentType<any>>(
    importFunc: () => Promise<{ default: T }>
  ) => {
    return React.lazy(importFunc);
  },

  // Preload modules for better UX
  preload: async (importFunc: () => Promise<any>) => {
    try {
      await importFunc();
    } catch (error) {
      console.warn('Module preload failed:', error);
    }
  },
};

// Network optimization
export const NetworkOptimization = {
  // Request deduplication
  createRequestDeduplicator: <T>() => {
    const activeRequests = new Map<string, Promise<T>>();
    
    return (key: string, requestFn: () => Promise<T>): Promise<T> => {
      if (activeRequests.has(key)) {
        return activeRequests.get(key)!;
      }
      
      const promise = requestFn().finally(() => {
        activeRequests.delete(key);
      });
      
      activeRequests.set(key, promise);
      return promise;
    };
  },

  // Request batching
  createRequestBatcher: <T, R>(
    batchFn: (requests: T[]) => Promise<R[]>,
    delay = 10
  ) => {
    let batchQueue: T[] = [];
    let batchPromises: { resolve: (value: R) => void; reject: (error: any) => void }[] = [];
    let batchTimeout: NodeJS.Timeout | number | null = null;
    
    const processBatch = async () => {
      const currentQueue = [...batchQueue];
      const currentPromises = [...batchPromises];
      
      batchQueue = [];
      batchPromises = [];
      batchTimeout = null;
      
      try {
        const results = await batchFn(currentQueue);
        results.forEach((result, index) => {
          currentPromises[index]?.resolve(result);
        });
      } catch (error) {
        currentPromises.forEach(({ reject }) => reject(error));
      }
    };
    
    return (request: T): Promise<R> => {
      return new Promise((resolve, reject) => {
        batchQueue.push(request);
        batchPromises.push({ resolve, reject });
        
        if (!batchTimeout) {
          batchTimeout = setTimeout(processBatch, delay);
        }
      });
    };
  },
};