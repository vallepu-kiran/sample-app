import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, Typography } from '@/constants/Theme';
import { testConnection, getNetworkInfo } from '@/utils/networkConfig';

interface HealthCheckProps {
  onStatusChange?: (isHealthy: boolean) => void;
}

export const HealthCheck: React.FC<HealthCheckProps> = ({ onStatusChange }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [status, setStatus] = useState<'checking' | 'healthy' | 'unhealthy' | 'unknown'>('unknown');
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  const checkHealth = async () => {
    setStatus('checking');
    setError(null);
    
    try {
      const isHealthy = await testConnection();
      
      if (isHealthy) {
        setStatus('healthy');
        setLastChecked(new Date());
        onStatusChange?.(true);
      } else {
        setStatus('unhealthy');
        const networkInfo = getNetworkInfo();
        setError(`Cannot reach ${networkInfo.backendUrl}`);
        setLastChecked(new Date());
        onStatusChange?.(false);
      }
    } catch (err) {
      setStatus('unhealthy');
      setError(err instanceof Error ? err.message : 'Unknown error');
      setLastChecked(new Date());
      onStatusChange?.(false);
    }
  };

  useEffect(() => {
    checkHealth();
  }, []);

  const getStatusColor = () => {
    switch (status) {
      case 'healthy': return colors.success;
      case 'unhealthy': return colors.error;
      case 'checking': return colors.secondary;
      default: return colors.textMuted;
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'healthy': return 'check-circle';
      case 'unhealthy': return 'error';
      case 'checking': return 'refresh';
      default: return 'help';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'healthy': return 'Backend Connected';
      case 'unhealthy': return 'Backend Unavailable';
      case 'checking': return 'Checking...';
      default: return 'Unknown';
    }
  };

  return (
    <TouchableOpacity 
      style={[styles.container, { backgroundColor: colors.surface }]} 
      onPress={checkHealth}
    >
      <View style={styles.statusRow}>
        <MaterialIcons 
          name={getStatusIcon()} 
          size={16} 
          color={getStatusColor()} 
        />
        <Text style={[styles.statusText, { color: getStatusColor() }]}>
          {getStatusText()}
        </Text>
      </View>
      
      {lastChecked && (
        <Text style={[styles.timestamp, { color: colors.textMuted }]}>
          Last checked: {lastChecked.toLocaleTimeString()}
        </Text>
      )}
      
      {error && (
        <Text style={[styles.error, { color: colors.error }]}>
          {error}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: Spacing.sm,
    marginVertical: Spacing.xs,
    borderRadius: 8,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    marginLeft: Spacing.xs,
  },
  timestamp: {
    fontSize: Typography.fontSize.xs,
    marginTop: 2,
  },
  error: {
    fontSize: Typography.fontSize.xs,
    marginTop: 2,
  },
});