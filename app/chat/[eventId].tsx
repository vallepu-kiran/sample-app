import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { MaterialIcons } from '@expo/vector-icons';

import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '@/constants/Theme';
import { AppDispatch, RootState } from '@/store';
import { 
  fetchMessages, 
  sendMessage, 
  setCurrentEventId, 
  addTypingUser, 
  removeTypingUser,
  Message 
} from '@/store/slices/chatSlice';
import { AnimatedButton } from '@/components/ui/AnimatedButton';

interface MessageItemProps {
  message: Message;
  isOwn: boolean;
  colors: any;
}

const MessageItem: React.FC<MessageItemProps> = ({ message, isOwn, colors }) => {
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  return (
    <Animated.View 
      style={[
        styles.messageContainer,
        isOwn ? styles.ownMessage : styles.otherMessage
      ]}
      entering={FadeInDown.delay(100)}
    >
      {!isOwn && (
        <View style={styles.messageHeader}>
          <Image
            source={
              message.senderAvatar 
                ? { uri: message.senderAvatar }
                : require('@/assets/images/default-avatar.png')
            }
            style={styles.senderAvatar}
          />
          <Text style={[styles.senderName, { color: colors.textSecondary }]}>
            {message.senderName}
          </Text>
        </View>
      )}
      
      <View style={[
        styles.messageBubble,
        {
          backgroundColor: isOwn ? colors.primary : colors.surface,
          alignSelf: isOwn ? 'flex-end' : 'flex-start',
        }
      ]}>
        <Text style={[
          styles.messageText,
          { color: isOwn ? colors.white : colors.text }
        ]}>
          {message.message}
        </Text>
        
        <Text style={[
          styles.messageTime,
          { 
            color: isOwn ? colors.white + '80' : colors.textMuted,
            alignSelf: isOwn ? 'flex-end' : 'flex-start'
          }
        ]}>
          {formatTime(message.timestamp)}
          {message.isEdited && ' (edited)'}
        </Text>
      </View>
    </Animated.View>
  );
};

export default function EventChatScreen() {
  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const { messagesByEvent, isLoading, typingUsers } = useSelector((state: RootState) => state.chat);
  const { user } = useSelector((state: RootState) => state.auth);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [messageText, setMessageText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const eventIdNum = parseInt(eventId || '0');
  const messages = messagesByEvent[eventIdNum] || [];
  const eventTypingUsers = typingUsers[eventIdNum] || [];

  useEffect(() => {
    if (eventIdNum) {
      dispatch(setCurrentEventId(eventIdNum));
      dispatch(fetchMessages(eventIdNum));
    }

    return () => {
      dispatch(setCurrentEventId(null));
    };
  }, [dispatch, eventIdNum]);

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages.length]);

  const handleSendMessage = async () => {
    if (!messageText.trim() || isSending) return;

    const messageToSend = messageText.trim();
    setMessageText('');
    setIsSending(true);

    try {
      await dispatch(sendMessage({
        eventId: eventIdNum,
        message: messageToSend
      })).unwrap();
    } catch (error) {
      Alert.alert('Error', 'Failed to send message');
      setMessageText(messageToSend); // Restore message on error
    } finally {
      setIsSending(false);
    }
  };

  const handleTyping = (text: string) => {
    setMessageText(text);
    
    if (user && text.length > 0) {
      dispatch(addTypingUser({ eventId: eventIdNum, userId: user.id }));
      
      // Clear existing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
      // Remove typing indicator after 3 seconds of inactivity
      typingTimeoutRef.current = setTimeout(() => {
        if (user) {
          dispatch(removeTypingUser({ eventId: eventIdNum, userId: user.id }));
        }
      }, 3000);
    } else if (user) {
      dispatch(removeTypingUser({ eventId: eventIdNum, userId: user.id }));
    }
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isOwn = item.senderId === user?.id;
    return <MessageItem message={item} isOwn={isOwn} colors={colors} />;
  };

  const renderTypingIndicator = () => {
    if (eventTypingUsers.length === 0) return null;

    return (
      <Animated.View 
        style={[styles.typingIndicator, { backgroundColor: colors.surface }]}
        entering={FadeInUp}
      >
        <View style={styles.typingDots}>
          <View style={[styles.typingDot, { backgroundColor: colors.textMuted }]} />
          <View style={[styles.typingDot, { backgroundColor: colors.textMuted }]} />
          <View style={[styles.typingDot, { backgroundColor: colors.textMuted }]} />
        </View>
        <Text style={[styles.typingText, { color: colors.textSecondary }]}>
          Someone is typing...
        </Text>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Event Chat
        </Text>
        
        <TouchableOpacity style={styles.actionButton}>
          <MaterialIcons name="more-vert" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView 
        style={styles.chatContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <MaterialIcons name="chat" size={48} color={colors.textMuted} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No messages yet. Start the conversation!
              </Text>
            </View>
          )}
        />

        {/* Typing Indicator */}
        {renderTypingIndicator()}

        {/* Message Input */}
        <View style={[styles.inputContainer, { backgroundColor: colors.surface }]}>
          <View style={[styles.inputWrapper, { backgroundColor: colors.background }]}>
            <TextInput
              style={[styles.textInput, { color: colors.text }]}
              placeholder="Type a message..."
              placeholderTextColor={colors.textMuted}
              value={messageText}
              onChangeText={handleTyping}
              multiline
              maxLength={500}
              editable={!isSending}
            />
            
            <TouchableOpacity 
              style={[
                styles.sendButton,
                { 
                  backgroundColor: messageText.trim() ? colors.primary : colors.textMuted,
                  opacity: isSending ? 0.6 : 1
                }
              ]}
              onPress={handleSendMessage}
              disabled={!messageText.trim() || isSending}
            >
              {isSending ? (
                <MaterialIcons name="hourglass-empty" size={20} color={colors.white} />
              ) : (
                <MaterialIcons name="send" size={20} color={colors.white} />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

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
    shadowColor: Shadows.small.shadowColor,
    shadowOffset: Shadows.small.shadowOffset,
    shadowOpacity: Shadows.small.shadowOpacity,
    shadowRadius: Shadows.small.shadowRadius,
    elevation: Shadows.small.elevation,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatContainer: {
    flex: 1,
  },
  messagesList: {
    padding: Spacing.md,
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  emptyText: {
    fontSize: Typography.fontSize.md,
    textAlign: 'center',
    marginTop: Spacing.md,
  },
  messageContainer: {
    marginBottom: Spacing.md,
    maxWidth: '80%',
  },
  ownMessage: {
    alignSelf: 'flex-end',
  },
  otherMessage: {
    alignSelf: 'flex-start',
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  senderAvatar: {
    width: 20,
    height: 20,
    borderRadius: BorderRadius.full,
    marginRight: Spacing.xs,
  },
  senderName: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.medium,
  },
  messageBubble: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
    shadowColor: Shadows.small.shadowColor,
    shadowOffset: Shadows.small.shadowOffset,
    shadowOpacity: Shadows.small.shadowOpacity,
    shadowRadius: Shadows.small.shadowRadius,
    elevation: Shadows.small.elevation,
  },
  messageText: {
    fontSize: Typography.fontSize.md,
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.md,
  },
  messageTime: {
    fontSize: Typography.fontSize.xs,
    marginTop: Spacing.xs,
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    borderRadius: BorderRadius.lg,
  },
  typingDots: {
    flexDirection: 'row',
    marginRight: Spacing.sm,
  },
  typingDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginRight: 2,
  },
  typingText: {
    fontSize: Typography.fontSize.sm,
    fontStyle: 'italic',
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
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    shadowColor: Shadows.small.shadowColor,
    shadowOffset: Shadows.small.shadowOffset,
    shadowOpacity: Shadows.small.shadowOpacity,
    shadowRadius: Shadows.small.shadowRadius,
    elevation: Shadows.small.elevation,
  },
  textInput: {
    flex: 1,
    fontSize: Typography.fontSize.md,
    maxHeight: 100,
    paddingVertical: Spacing.xs,
    marginRight: Spacing.sm,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Shadows.small.shadowColor,
    shadowOffset: Shadows.small.shadowOffset,
    shadowOpacity: Shadows.small.shadowOpacity,
    shadowRadius: Shadows.small.shadowRadius,
    elevation: Shadows.small.elevation,
  },
});