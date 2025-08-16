import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeImage } from '@/components/ui/SafeImage';
import Animated, { FadeInUp, FadeInLeft, FadeInRight } from 'react-native-reanimated';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, Typography, BorderRadius } from '@/constants/Theme';

export interface ChatMessage {
  id: number;
  senderId: number;
  senderName: string;
  senderAvatar?: string;
  message: string;
  timestamp: string;
  isOwn: boolean;
}

interface ChatMessageProps {
  message: ChatMessage;
  index: number;
}

export const ChatMessageComponent: React.FC<ChatMessageProps> = ({ message, index }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <Animated.View
      style={[
        styles.messageContainer,
        message.isOwn ? styles.ownMessage : styles.otherMessage
      ]}
      entering={message.isOwn ? FadeInRight.delay(index * 50) : FadeInLeft.delay(index * 50)}
    >
      {!message.isOwn && (
        <View style={styles.avatarContainer}>
          {message.senderAvatar ? (
            <SafeImage
              source={{ uri: message.senderAvatar }}
              style={styles.avatar}
              contentFit="cover"
            />
          ) : (
            <View style={[styles.avatarPlaceholder, { backgroundColor: colors.primary }]}>
              <Text style={[styles.avatarText, { color: colors.white }]}>
                {message.senderName?.charAt(0)?.toUpperCase() || '?'}
              </Text>
            </View>
          )}
        </View>
      )}

      <View style={[
        styles.messageBubble,
        {
          backgroundColor: message.isOwn ? colors.primary : colors.surface,
          maxWidth: message.isOwn ? '80%' : '75%',
        }
      ]}>
        {!message.isOwn && (
          <Text style={[styles.senderName, { color: colors.primary }]}>
            {message.senderName}
          </Text>
        )}
        
        <Text style={[
          styles.messageText,
          { color: message.isOwn ? colors.white : colors.text }
        ]}>
          {message.message}
        </Text>
        
        <Text style={[
          styles.timestamp,
          { color: message.isOwn ? colors.white + '80' : colors.textSecondary }
        ]}>
          {formatTime(message.timestamp)}
        </Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  messageContainer: {
    flexDirection: 'row',
    marginVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
  },
  ownMessage: {
    justifyContent: 'flex-end',
  },
  otherMessage: {
    justifyContent: 'flex-start',
  },
  avatarContainer: {
    marginRight: Spacing.sm,
    alignSelf: 'flex-end',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  avatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
  },
  messageBubble: {
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.xs,
  },
  senderName: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.semibold,
    marginBottom: Spacing.xs,
  },
  messageText: {
    fontSize: Typography.fontSize.md,
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.md,
    marginBottom: Spacing.xs,
  },
  timestamp: {
    fontSize: Typography.fontSize.xs,
    alignSelf: 'flex-end',
  },
});