import { Middleware } from '@reduxjs/toolkit';

interface PerformanceMetrics {
  actionType: string;
  duration: number;
  timestamp: number;
  payloadSize?: number;
  stateSize?: number;
}

interface PerformanceConfig {
  logSlowActions: boolean;
  slowActionThreshold: number;
  logStateSize: boolean;
  logPayloadSize: boolean;
  maxMetricsHistory: number;
  enableInProduction: boolean;
}

class PerformanceMonitor {
  private metrics: PerformanceMetrics[] = [];
  private config: PerformanceConfig;

  constructor(config: Partial<PerformanceConfig> = {}) {
    this.config = {
      logSlowActions: true,
      slowActionThreshold: 50, // ms
      logStateSize: false,
      logPayloadSize: false,
      maxMetricsHistory: 100,
      enableInProduction: false,
      ...config,
    };
  }

  recordMetric(metric: PerformanceMetrics) {
    this.metrics.push(metric);
    
    // Keep metrics history within bounds
    if (this.metrics.length > this.config.maxMetricsHistory) {
      this.metrics = this.metrics.slice(-this.config.maxMetricsHistory);
    }

    // Log slow actions
    if (this.config.logSlowActions && metric.duration > this.config.slowActionThreshold) {
      console.warn(
        `[Redux Performance] Slow action detected: ${metric.actionType} took ${metric.duration.toFixed(2)}ms`
      );
    }
  }

  getMetrics(): PerformanceMetrics[] {
    return [...this.metrics];
  }

  getAverageActionTime(actionType?: string): number {
    const filteredMetrics = actionType 
      ? this.metrics.filter(m => m.actionType === actionType)
      : this.metrics;
    
    if (filteredMetrics.length === 0) return 0;
    
    const totalTime = filteredMetrics.reduce((sum, metric) => sum + metric.duration, 0);
    return totalTime / filteredMetrics.length;
  }

  getSlowestActions(count = 10): PerformanceMetrics[] {
    return [...this.metrics]
      .sort((a, b) => b.duration - a.duration)
      .slice(0, count);
  }

  clear() {
    this.metrics = [];
  }
}

// Global performance monitor instance
const performanceMonitor = new PerformanceMonitor();

// Calculate object size for performance monitoring
function calculateObjectSize(obj: any): number {
  try {
    return JSON.stringify(obj).length;
  } catch {
    return 0;
  }
}

// Redux middleware for performance monitoring
export const createPerformanceMiddleware = (
  config: Partial<PerformanceConfig> = {}
): Middleware => {
  const monitor = new PerformanceMonitor(config);
  
  // Only enable in development unless explicitly configured
  if (!__DEV__ && !config.enableInProduction) {
    return (store) => (next) => (action) => next(action);
  }

  return (store) => (next) => (action) => {
    const startTime = performance.now();
    const startState = store.getState();
    
    // Calculate payload size if enabled
    const payloadSize = config.logPayloadSize ? calculateObjectSize(action) : undefined;
    
    // Execute the action
    const result = next(action);
    
    const endTime = performance.now();
    const duration = endTime - startTime;
    
    // Calculate state size if enabled
    const endState = store.getState();
    const stateSize = config.logStateSize ? calculateObjectSize(endState) : undefined;
    
    // Record performance metric
    monitor.recordMetric({
      actionType: (action as any)?.type || 'unknown',
      duration,
      timestamp: Date.now(),
      payloadSize,
      stateSize,
    });

    return result;
  };
};

// State size monitoring middleware
export const createStateSizeMiddleware = (
  maxStateSize: number = 10 * 1024 * 1024 // 10MB
): Middleware => {
  let lastStateSize = 0;
  
  return (store) => (next) => (action) => {
    const result = next(action);
    
    if (__DEV__) {
      const state = store.getState();
      const currentStateSize = calculateObjectSize(state);
      
      // Log state size growth
      if (currentStateSize > lastStateSize * 1.5) {
        console.warn(
          `[Redux State] State size grew significantly: ${lastStateSize} -> ${currentStateSize} bytes after ${(action as any)?.type || 'unknown'}`
        );
      }
      
      // Warning for large state
      if (currentStateSize > maxStateSize) {
        console.error(
          `[Redux State] State size exceeded limit: ${currentStateSize} bytes (limit: ${maxStateSize})`
        );
      }
      
      lastStateSize = currentStateSize;
    }
    
    return result;
  };
};

// Action frequency monitoring
export const createActionFrequencyMiddleware = (
  windowMs: number = 1000,
  maxActionsPerWindow: number = 100
): Middleware => {
  const actionCounts = new Map<string, number[]>();
  
  return (store) => (next) => (action) => {
    if (__DEV__) {
      const now = Date.now();
      const actionType = (action as any)?.type || 'unknown';
      
      // Get or create action history
      if (!actionCounts.has(actionType)) {
        actionCounts.set(actionType, []);
      }
      
      const timestamps = actionCounts.get(actionType)!;
      
      // Remove old timestamps outside the window
      const windowStart = now - windowMs;
      const filteredTimestamps = timestamps.filter(ts => ts > windowStart);
      
      // Add current timestamp
      filteredTimestamps.push(now);
      actionCounts.set(actionType, filteredTimestamps);
      
      // Check frequency
      if (filteredTimestamps.length > maxActionsPerWindow) {
        console.warn(
          `[Redux Frequency] High frequency action detected: ${actionType} dispatched ${filteredTimestamps.length} times in ${windowMs}ms`
        );
      }
    }
    
    return next(action);
  };
};

// Memory leak detection middleware
export const createMemoryLeakMiddleware = (): Middleware => {
  let baselineMemory = 0;
  let actionCount = 0;
  const memoryCheckInterval = 100; // Check every 100 actions
  
  return (store) => (next) => (action) => {
    const result = next(action);
    
    if (__DEV__) {
      actionCount++;
      
      // Periodic memory check
      if (actionCount % memoryCheckInterval === 0) {
        if (typeof window !== 'undefined' && (window as any).performance?.memory) {
          const memory = (window as any).performance.memory;
          const currentMemory = memory.usedJSHeapSize;
          
          if (baselineMemory === 0) {
            baselineMemory = currentMemory;
          } else {
            const memoryIncrease = currentMemory - baselineMemory;
            const increasePercentage = (memoryIncrease / baselineMemory) * 100;
            
            // Warning for significant memory growth
            if (increasePercentage > 50) {
              console.warn(
                `[Redux Memory] Potential memory leak detected: ${increasePercentage.toFixed(1)}% increase (${(memoryIncrease / 1024 / 1024).toFixed(2)}MB)`
              );
            }
          }
        }
      }
    }
    
    return result;
  };
};

// Batch action middleware for performance
export const createBatchMiddleware = (): Middleware => {
  let batchedActions: any[] = [];
  let batchTimeout: NodeJS.Timeout | number | null = null;
  
  const processBatch = (store: any, next: any) => {
    if (batchedActions.length === 0) return;
    
    console.log(`[Redux Batch] Processing batch of ${batchedActions.length} actions`);
    
    // Process all batched actions
    batchedActions.forEach(action => next(action));
    batchedActions = [];
    batchTimeout = null;
  };
  
  return (store) => (next) => (action) => {
    // Check if action should be batched
    if ((action as any)?.meta?.batch) {
      batchedActions.push(action);
      
      // Set up batch processing
      if (!batchTimeout) {
        batchTimeout = setTimeout(() => {
          processBatch(store, next);
        }, 16); // Batch for one frame
      }
      
      return;
    }
    
    return next(action);
  };
};

// Export performance monitor for external access
export { performanceMonitor };

// Export a default performance middleware with sensible defaults
export const performanceMiddleware = createPerformanceMiddleware({
  logSlowActions: true,
  slowActionThreshold: 50,
  logStateSize: false,
  logPayloadSize: false,
  maxMetricsHistory: 100,
});

// State cleanup middleware
export const createStateCleanupMiddleware = (
  cleanupActions: string[] = []
): Middleware => {
  return (store) => (next) => (action) => {
    const result = next(action);
    
    // Trigger cleanup for specific actions
    if (cleanupActions.includes((action as any)?.type || '')) {
      // Force garbage collection if available
      if (typeof window !== 'undefined' && (window as any).gc) {
        setTimeout(() => {
          (window as any).gc();
        }, 0);
      }
    }
    
    return result;
  };
};