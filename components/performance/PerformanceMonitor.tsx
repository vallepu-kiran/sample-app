import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';

import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, Typography, BorderRadius } from '@/constants/Theme';
import { AnimatedCard } from '@/components/ui/AnimatedCard';
import { performanceMonitor } from '@/store/middleware/performanceMiddleware';
import { MemoryManagement, Performance } from '@/utils/optimization';

interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  color?: string;
  icon?: string;
  subtitle?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  unit,
  color,
  icon = 'analytics',
  subtitle,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const displayColor = color || colors.primary;

  return (
    <AnimatedCard style={styles.metricCard} variant="elevated">
      <View style={styles.metricHeader}>
        <View style={[styles.metricIcon, { backgroundColor: displayColor + '20' }]}>
          <MaterialIcons name={icon as any} size={20} color={displayColor} />
        </View>
        <Text style={[styles.metricTitle, { color: colors.text }]}>
          {title}
        </Text>
      </View>
      
      <View style={styles.metricContent}>
        <Text style={[styles.metricValue, { color: displayColor }]}>
          {value}
          {unit && <Text style={styles.metricUnit}> {unit}</Text>}
        </Text>
        {subtitle && (
          <Text style={[styles.metricSubtitle, { color: colors.textSecondary }]}>
            {subtitle}
          </Text>
        )}
      </View>
    </AnimatedCard>
  );
};

interface PerformanceMonitorProps {
  visible: boolean;
  onClose: () => void;
}

export const PerformanceMonitor: React.FC<PerformanceMonitorProps> = ({
  visible,
  onClose,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [metrics, setMetrics] = useState({
    memoryUsage: { used: 0, total: 0, limit: 0 },
    reduxMetrics: {
      totalActions: 0,
      averageActionTime: 0,
      slowestActions: [] as any[],
    },
    renderMetrics: {
      totalRenders: 0,
      averageRenderTime: 0,
    },
  });

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!visible) return;

    const updateMetrics = () => {
      // Memory metrics
      const memoryUsage = MemoryManagement.getMemoryUsage() || { used: 0, total: 0, limit: 0 };
      
      // Redux metrics
      const reduxMetrics = performanceMonitor.getMetrics();
      const totalActions = reduxMetrics.length;
      const averageActionTime = performanceMonitor.getAverageActionTime();
      const slowestActions = performanceMonitor.getSlowestActions(5);

      setMetrics({
        memoryUsage,
        reduxMetrics: {
          totalActions,
          averageActionTime,
          slowestActions,
        },
        renderMetrics: {
          totalRenders: 0, // Would need to be tracked globally
          averageRenderTime: 0,
        },
      });
    };

    updateMetrics();
    const interval = setInterval(updateMetrics, 2000);

    return () => clearInterval(interval);
  }, [visible, refreshKey]);

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  const handleClearMetrics = () => {
    performanceMonitor.clear();
    Performance.clear();
    handleRefresh();
  };

  const formatBytes = (bytes: number) => {
    return `${bytes.toFixed(1)} MB`;
  };

  const formatTime = (ms: number) => {
    if (ms < 1) return `${(ms * 1000).toFixed(0)}μs`;
    return `${ms.toFixed(2)}ms`;
  };

  const getMemoryColor = (percentage: number) => {
    if (percentage > 80) return '#EF4444'; // Red
    if (percentage > 60) return '#F59E0B'; // Orange
    return '#10B981'; // Green
  };

  const memoryPercentage = metrics.memoryUsage.limit > 0 
    ? (metrics.memoryUsage.used / metrics.memoryUsage.limit) * 100 
    : 0;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <MaterialIcons name="close" size={24} color={colors.text} />
          </TouchableOpacity>
          
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            Performance Monitor
          </Text>
          
          <TouchableOpacity onPress={handleRefresh} style={styles.refreshButton}>
            <MaterialIcons name="refresh" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Memory Metrics */}
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Memory Usage
          </Text>
          
          <View style={styles.metricsGrid}>
            <MetricCard
              title="Used Memory"
              value={formatBytes(metrics.memoryUsage.used)}
              color={getMemoryColor(memoryPercentage)}
              icon="memory"
              subtitle={`${memoryPercentage.toFixed(1)}% of limit`}
            />
            
            <MetricCard
              title="Total Memory"
              value={formatBytes(metrics.memoryUsage.total)}
              icon="storage"
            />
          </View>

          {/* Redux Metrics */}
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Redux Performance
          </Text>
          
          <View style={styles.metricsGrid}>
            <MetricCard
              title="Total Actions"
              value={metrics.reduxMetrics.totalActions}
              icon="flash-on"
              color="#8B5CF6"
            />
            
            <MetricCard
              title="Avg Action Time"
              value={formatTime(metrics.reduxMetrics.averageActionTime)}
              icon="timer"
              color="#10B981"
            />
          </View>

          {/* Slowest Actions */}
          {metrics.reduxMetrics.slowestActions.length > 0 && (
            <>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Slowest Actions
              </Text>
              
              <AnimatedCard style={styles.slowActionsCard} variant="elevated">
                {metrics.reduxMetrics.slowestActions.map((action, index) => (
                  <View key={index} style={styles.slowActionItem}>
                    <View style={styles.slowActionContent}>
                      <Text style={[styles.slowActionType, { color: colors.text }]}>
                        {action.actionType}
                      </Text>
                      <Text style={[styles.slowActionTime, { color: colors.error }]}>
                        {formatTime(action.duration)}
                      </Text>
                    </View>
                    {index < metrics.reduxMetrics.slowestActions.length - 1 && (
                      <View style={[styles.slowActionDivider, { backgroundColor: colors.border }]} />
                    )}
                  </View>
                ))}
              </AnimatedCard>
            </>
          )}

          {/* Performance Tips */}
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Performance Tips
          </Text>
          
          <AnimatedCard style={styles.tipsCard} variant="elevated">
            <View style={styles.tip}>
              <MaterialIcons name="lightbulb" size={20} color={colors.warning} />
              <Text style={[styles.tipText, { color: colors.text }]}>
                Keep action execution time under 50ms for smooth UI
              </Text>
            </View>
            
            <View style={styles.tip}>
              <MaterialIcons name="lightbulb" size={20} color={colors.warning} />
              <Text style={[styles.tipText, { color: colors.text }]}>
                Monitor memory usage to prevent leaks
              </Text>
            </View>
            
            <View style={styles.tip}>
              <MaterialIcons name="lightbulb" size={20} color={colors.warning} />
              <Text style={[styles.tipText, { color: colors.text }]}>
                Use VirtualizedList for large datasets
              </Text>
            </View>
          </AnimatedCard>

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.error + '20' }]}
              onPress={handleClearMetrics}
            >
              <MaterialIcons name="clear-all" size={20} color={colors.error} />
              <Text style={[styles.actionButtonText, { color: colors.error }]}>
                Clear Metrics
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.primary + '20' }]}
              onPress={() => {
                if (__DEV__) {
                  MemoryManagement.forceGC();
                  handleRefresh();
                }
              }}
            >
              <MaterialIcons name="cleaning-services" size={20} color={colors.primary} />
              <Text style={[styles.actionButtonText, { color: colors.primary }]}>
                Force GC
              </Text>
            </TouchableOpacity>
          </View>

          {/* Development Only Notice */}
          {__DEV__ && (
            <View style={styles.devNotice}>
              <MaterialIcons name="developer-mode" size={16} color={colors.warning} />
              <Text style={[styles.devNoticeText, { color: colors.textSecondary }]}>
                Performance monitoring is only available in development mode
              </Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

// Performance Monitor Toggle Button
interface PerformanceToggleProps {
  style?: any;
}

export const PerformanceToggle: React.FC<PerformanceToggleProps> = ({ style }) => {
  const [isVisible, setIsVisible] = useState(false);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  // Only show in development
  if (!__DEV__) {
    return null;
  }

  return (
    <>
      <TouchableOpacity
        style={[styles.toggleButton, { backgroundColor: colors.primary }, style]}
        onPress={() => setIsVisible(true)}
      >
        <MaterialIcons name="speed" size={20} color={colors.white} />
      </TouchableOpacity>
      
      <PerformanceMonitor
        visible={isVisible}
        onClose={() => setIsVisible(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  refreshButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
  },
  content: {
    flex: 1,
    padding: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -Spacing.xs,
  },
  metricCard: {
    flex: 1,
    minWidth: '45%',
    margin: Spacing.xs,
    padding: Spacing.md,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  metricIcon: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  metricTitle: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    flex: 1,
  },
  metricContent: {
    alignItems: 'flex-start',
  },
  metricValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
  },
  metricUnit: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.normal,
  },
  metricSubtitle: {
    fontSize: Typography.fontSize.xs,
    marginTop: Spacing.xs,
  },
  slowActionsCard: {
    marginBottom: Spacing.lg,
  },
  slowActionItem: {
    paddingVertical: Spacing.sm,
  },
  slowActionContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  slowActionType: {
    fontSize: Typography.fontSize.sm,
    flex: 1,
  },
  slowActionTime: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
  },
  slowActionDivider: {
    height: 1,
    marginTop: Spacing.sm,
  },
  tipsCard: {
    padding: Spacing.md,
  },
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  tipText: {
    fontSize: Typography.fontSize.sm,
    marginLeft: Spacing.sm,
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    marginTop: Spacing.lg,
    marginHorizontal: -Spacing.xs,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    margin: Spacing.xs,
  },
  actionButtonText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    marginLeft: Spacing.sm,
  },
  devNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  devNoticeText: {
    fontSize: Typography.fontSize.xs,
    marginLeft: Spacing.sm,
    flex: 1,
  },
  toggleButton: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
});