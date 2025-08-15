import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
} from 'react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/Theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle | ViewStyle[];
  textStyle?: TextStyle | TextStyle[];
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  style,
  textStyle,
  icon,
  iconPosition = 'left',
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const getButtonStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      borderRadius: BorderRadius.md,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
    };

    // Size styles
    switch (size) {
      case 'small':
        baseStyle.paddingVertical = Spacing.xs;
        baseStyle.paddingHorizontal = Spacing.md;
        break;
      case 'large':
        baseStyle.paddingVertical = Spacing.lg;
        baseStyle.paddingHorizontal = Spacing.xl;
        break;
      default:
        baseStyle.paddingVertical = Spacing.md;
        baseStyle.paddingHorizontal = Spacing.lg;
    }

    // Variant styles
    switch (variant) {
      case 'primary':
        baseStyle.backgroundColor = disabled ? colors.textMuted : colors.primary;
        break;
      case 'secondary':
        baseStyle.backgroundColor = disabled ? colors.textMuted : colors.secondary;
        break;
      case 'outline':
        baseStyle.borderWidth = 1;
        baseStyle.borderColor = disabled ? colors.textMuted : colors.primary;
        baseStyle.backgroundColor = 'transparent';
        break;
      case 'ghost':
        baseStyle.backgroundColor = 'transparent';
        break;
    }

    return baseStyle;
  };

  const getTextStyle = (): TextStyle => {
    const baseTextStyle: TextStyle = {
      fontWeight: Typography.fontWeight.medium,
    };

    // Size styles
    switch (size) {
      case 'small':
        baseTextStyle.fontSize = Typography.fontSize.sm;
        break;
      case 'large':
        baseTextStyle.fontSize = Typography.fontSize.lg;
        break;
      default:
        baseTextStyle.fontSize = Typography.fontSize.md;
    }

    // Variant styles
    switch (variant) {
      case 'primary':
      case 'secondary':
        baseTextStyle.color = colors.white;
        break;
      case 'outline':
        baseTextStyle.color = disabled ? colors.textMuted : colors.primary;
        break;
      case 'ghost':
        baseTextStyle.color = disabled ? colors.textMuted : colors.primary;
        break;
    }

    return baseTextStyle;
  };

  const handlePress = () => {
    if (!disabled && !loading) {
      onPress();
    }
  };

  const showIcon = icon && !loading;
  const showSpinner = loading;

  return (
    <TouchableOpacity
      style={[getButtonStyle(), style]}
      onPress={handlePress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {showIcon && iconPosition === 'left' && (
        <React.Fragment>
          {icon}
          <Text style={[getTextStyle(), textStyle, { marginLeft: Spacing.xs }]}>
            {title}
          </Text>
        </React.Fragment>
      )}
      
      {showSpinner && (
        <ActivityIndicator 
          size="small" 
          color={variant === 'outline' || variant === 'ghost' ? colors.primary : colors.white}
          style={{ marginRight: title ? Spacing.xs : 0 }}
        />
      )}
      
      {!showIcon && !showSpinner && (
        <Text style={[getTextStyle(), textStyle]}>{title}</Text>
      )}
      
      {showIcon && iconPosition === 'right' && (
        <React.Fragment>
          <Text style={[getTextStyle(), textStyle, { marginRight: Spacing.xs }]}>
            {title}
          </Text>
          {icon}
        </React.Fragment>
      )}
    </TouchableOpacity>
  );
};