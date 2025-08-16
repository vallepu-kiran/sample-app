import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';

interface SimpleLoadingSpinnerProps {
  size?: 'small' | 'large';
  color?: string;
}

export const SimpleLoadingSpinner: React.FC<SimpleLoadingSpinnerProps> = ({
  size = 'large',
  color = '#007AFF',
}) => {
  return (
    <View style={styles.container}>
      <ActivityIndicator 
        size={size} 
        color={color} 
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
});