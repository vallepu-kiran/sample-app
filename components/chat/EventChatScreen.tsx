import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { MaterialIcons } from '@expo/vector-icons';
import Animated, { FadeInDown, SlideInUp } from 'react-native-reanimated';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, Typography, Shadows } from '@/constants/Theme';
import { AppDispatch, RootState } from '@/store';
import { sendMessage, fetchMessages, markMessagesAsRead, Message } from '@/store/slices/chatSlice';
import { ChatMessageComponent, ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { AnimatedCard } from '@/components/ui/AnimatedCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

interface EventChatScreenProps {
  eventId: number;
  eventTitle: string;
  isJoined: boolean;
}

export const EventChatScreen: React.FC<EventChatScreenProps> = ({
  eventId,
  eventTitle,
  isJoined,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const { 
    messages, 
    isLoading, 
    error,
    isConnected 
  } = useSelector((state: RootState) => state.chat);
  const { user } = useSelector((state: RootState) => state.auth);
  
  const flatListRef = useRef<FlatList>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Filter messages for this event
  const eventMessages = messages.filter(msg => msg.eventId === eventId);

  useEffect(() => {
    if (isJoined) {
      dispatch(fetchMessages(eventId));
      dispatch(markMessagesAsRead(eventId));
    }
  }, [dispatch, eventId, isJoined]);

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    if (eventMessages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [eventMessages.length]);

  const handleSendMessage = async (messageText: string) => {
    if (!isJoined || !user) {
      Alert.alert('Error', 'You must be joined to this event to send messages');
      return;
    }

    try {
      await dispatch(sendMessage({
        eventId,
        message: messageText,
      })).unwrap();
    } catch (error) {
      Alert.alert('Error', 'Failed to send message. Please try again.');
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await dispatch(fetchMessages(eventId));
    } finally {
      setRefreshing(false);
    }
  };

  const renderMessage = ({ item, index }: { item: Message; index: number }) => (
    <ChatMessageComponent
      message={{
        ...item,
        isOwn: item.senderId === user?.id,
      }}
      index={index}
    />
  );

  const renderHeader = () => (
    <Animated.View 
      style={styles.header}
      entering={SlideInUp.duration(600)}
    >
      <AnimatedCard style={styles.headerCard} variant="elevated">
        <View style={styles.headerContent}>
          <MaterialIcons name="chat" size={24} color={colors.primary} />
          <View style={styles.headerText}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              Event Chat
            </Text>
            <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
              {eventTitle}
            </Text>
          </View>
          <View style={[
            styles.statusIndicator,
            { backgroundColor: isConnected ? colors.success : colors.error }
          ]} />
        </View>
      </AnimatedCard>
    </Animated.View>
  );

  const renderEmpty = () => (
    <Animated.View 
      style={styles.emptyContainer}
      entering={FadeInDown.delay(300)}
    >
      <MaterialIcons name="chat-bubble-outline" size={64} color={colors.textMuted} />
      <Text style={[styles.emptyTitle, { color: colors.text }]}>
        No messages yet
      </Text>
      <Text style={[styles.emptyMessage, { color: colors.textSecondary }]}>
        {isJoined 
          ? "Be the first to start the conversation!" 
          : "Join this event to participate in the chat"
        }
      </Text>
    </Animated.View>
  );

  const renderFooter = () => {
    if (!isLoading) return null;
    return (
      <View style={styles.loadingFooter}>
        <LoadingSpinner size="small" />
      </View>
    );
  };

  if (!isJoined) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        {renderHeader()}
        <View style={styles.notJoinedContainer}>
          <MaterialIcons name="lock" size={64} color={colors.textMuted} />
          <Text style={[styles.notJoinedTitle, { color: colors.text }]}>
            Chat Restricted
          </Text>
          <Text style={[styles.notJoinedMessage, { color: colors.textSecondary }]}>
            You need to join this event to access the chat
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {renderHeader()}
      
      <FlatList
        ref={flatListRef}
        data={eventMessages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id.toString()}
        style={styles.messagesList}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
        onContentSizeChange={() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }}
      />

      <ChatInput
        onSendMessage={handleSendMessage}
        disabled={!isJoined || isLoading}
        placeholder={isConnected ? "Type a message..." : "Connecting..."}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
  },
  headerCard: {
    padding: Spacing.md,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerText: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  headerTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
  },
  headerSubtitle: {
    fontSize: Typography.fontSize.sm,
    marginTop: Spacing.xs,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    flexGrow: 1,
    paddingVertical: Spacing.md,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  emptyTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  emptyMessage: {
    fontSize: Typography.fontSize.md,
    textAlign: 'center',
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.md,
  },
  notJoinedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  notJoinedTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  notJoinedMessage: {
    fontSize: Typography.fontSize.md,
    textAlign: 'center',
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.md,
  },
  loadingFooter: {
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
});