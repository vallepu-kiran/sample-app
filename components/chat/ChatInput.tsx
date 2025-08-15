import React, { useState } from 'react';
import { View, TextInput, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring,
  withTiming,
  runOnJS,
  FadeInUp
} from 'react-native-reanimated';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '@/constants/Theme';
import { AnimatedButton } from '@/components/ui/AnimatedButton';

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  placeholder = "Type a message...",
  disabled = false,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [message, setMessage] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  
  const scale = useSharedValue(1);
  const borderWidth = useSharedValue(1);
  
  const handleSend = () => {
    if (message.trim() && !disabled) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };

  const handleFocus = () => {
    setIsFocused(true);
    scale.value = withSpring(1.02, { damping: 15, stiffness: 150 });
    borderWidth.value = withTiming(2, { duration: 200 });
  };

  const handleBlur = () => {
    setIsFocused(false);
    scale.value = withSpring(1, { damping: 15, stiffness: 150 });
    borderWidth.value = withTiming(1, { duration: 200 });
  };

  const animatedInputStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    borderWidth: borderWidth.value,
  }));

  const canSend = message.trim().length > 0 && !disabled;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={[styles.inputContainer, { backgroundColor: colors.background }]}>
        <Animated.View
          style={[
            styles.inputWrapper,
            {
              backgroundColor: colors.surface,
              borderColor: isFocused ? colors.primary : colors.border,
            },
            animatedInputStyle,
          ]}
        >
          <AnimatedTextInput
            style={[
              styles.textInput,
              { color: colors.text }
            ]}
            value={message}
            onChangeText={setMessage}
            placeholder={placeholder}
            placeholderTextColor={colors.textSecondary}
            multiline
            maxLength={500}
            onFocus={handleFocus}
            onBlur={handleBlur}
            editable={!disabled}
            onSubmitEditing={handleSend}
            blurOnSubmit={false}
          />

          <View style={styles.actionsContainer}>
            <AnimatedButton
              title=""
              onPress={handleSend}
              disabled={!canSend}
              variant={canSend ? "primary" : "ghost"}
              size="small"
              style={[
                styles.sendButton,
                {
                  opacity: canSend ? 1 : 0.5,
                }
              ]}
              icon={
                <MaterialIcons
                  name="send"
                  size={18}
                  color={canSend ? colors.white : colors.textSecondary}
                />
              }
              animationType="pulse"
            />
          </View>
        </Animated.View>

        {message.length > 0 && (
          <Animated.Text
            style={[
              styles.characterCount,
              { 
                color: message.length > 450 ? colors.warning : colors.textSecondary,
              }
            ]}
            entering={FadeInUp.duration(200)}
          >
            {message.length}/500
          </Animated.Text>
        )}
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'transparent',
  },
  inputContainer: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minHeight: 48,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  textInput: {
    flex: 1,
    fontSize: Typography.fontSize.md,
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.md,
    maxHeight: 100,
    minHeight: 20,
    paddingVertical: Spacing.sm,
  },
  actionsContainer: {
    marginLeft: Spacing.sm,
    alignItems: 'center',
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    padding: 0,
    minHeight: 36,
  },
  characterCount: {
    fontSize: Typography.fontSize.xs,
    textAlign: 'right',
    marginTop: Spacing.xs,
    marginRight: Spacing.sm,
  },
});