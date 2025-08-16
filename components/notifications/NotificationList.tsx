import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
  RefreshControl,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { MaterialIcons } from '@expo/vector-icons';

import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '@/constants/Theme';
import { AppDispatch, RootState } from '@/store';
import { 
  fetchNotifications, 
  markNotificationAsRead, 
  markAllNotificationsAsRead,
  deleteNotification,
  PushNotification 
} from '@/store/slices/notificationSlice';
import { AnimatedCard } from '@/components/ui/AnimatedCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { AnimatedButton } from '@/components/ui/AnimatedButton';

interface NotificationItemProps {
  notification: PushNotification;
  onPress: () => void;
  onDelete: () => void;
  index: number;
}

const NotificationItem: React.FC<NotificationItemProps> = ({ 
  notification, 
  onPress, 
  onDelete, 
  index 
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'event_join':
        return 'group-add';
      case 'event_update':
        return 'event';
      case 'chat_message':
        return 'chat';
      case 'review_received':
        return 'star';
      case 'event_reminder':
        return 'notifications';
      default:
        return 'info';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'event_join':
        return colors.success;
      case 'event_update':
        return colors.primary;
      case 'chat_message':
        return colors.info;
      case 'review_received':
        return colors.warning;
      case 'event_reminder':
        return colors.secondary;
      default:
        return colors.textMuted;
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    
    return date.toLocaleDateString();
  };

  return (
    <Animated.View entering={FadeInDown.delay(index * 100)}>
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        <AnimatedCard 
          style={[
            styles.notificationCard,
            !notification.read ? styles.unreadCard : {}
          ]} 
          variant="elevated"
        >
          <View style={styles.notificationContent}>
            {/* Icon */}
            <View style={[styles.iconContainer, { backgroundColor: getTypeColor(notification.type) + '20' }]}>
              <MaterialIcons 
                name={getTypeIcon(notification.type) as any} 
                size={20} 
                color={getTypeColor(notification.type)} 
              />
            </View>

            {/* Content */}
            <View style={styles.textContent}>
              <Text style={[styles.notificationTitle, { color: colors.text }]}>
                {notification.title}
              </Text>
              <Text 
                style={[styles.notificationBody, { color: colors.textSecondary }]}
                numberOfLines={2}
              >
                {notification.body}
              </Text>
              <Text style={[styles.notificationTime, { color: colors.textMuted }]}>
                {formatTime(notification.createdAt)}
              </Text>
            </View>

            {/* Actions */}
            <View style={styles.actions}>
              {!notification.read && (
                <View style={[styles.unreadDot, { backgroundColor: colors.primary }]} />
              )}
              
              <TouchableOpacity
                onPress={onDelete}
                style={styles.deleteButton}
              >
                <MaterialIcons name="close" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
          </View>
        </AnimatedCard>
      </TouchableOpacity>
    </Animated.View>
  );
};

interface NotificationListProps {
  onNotificationPress?: (notification: PushNotification) => void;
}

export const NotificationList: React.FC<NotificationListProps> = ({
  onNotificationPress
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { notifications, unreadCount, isLoading } = useSelector((state: RootState) => state.notifications);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const handleNotificationPress = (notification: PushNotification) => {
    if (!notification.read) {
      dispatch(markNotificationAsRead(notification.id));
    }
    
    if (onNotificationPress) {
      onNotificationPress(notification);
    }
  };

  const handleDeleteNotification = (notificationId: number) => {
    Alert.alert(
      'Delete Notification',
      'Are you sure you want to delete this notification?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => dispatch(deleteNotification(notificationId))
        }
      ]
    );
  };

  const handleMarkAllAsRead = () => {
    if (unreadCount > 0) {
      dispatch(markAllNotificationsAsRead());
    }
  };

  const handleRefresh = () => {
    dispatch(fetchNotifications());
  };

  const renderNotification = ({ item, index }: { item: PushNotification; index: number }) => (
    <NotificationItem
      notification={item}
      onPress={() => handleNotificationPress(item)}
      onDelete={() => handleDeleteNotification(item.id)}
      index={index}
    />
  );

  const renderHeader = () => (
    <Animated.View entering={FadeInUp.delay(200)} style={styles.header}>
      <View style={styles.headerContent}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Notifications
        </Text>
        {unreadCount > 0 && (
          <View style={[styles.unreadBadge, { backgroundColor: colors.primary }]}>
            <Text style={[styles.unreadCount, { color: colors.white }]}>
              {unreadCount}
            </Text>
          </View>
        )}
      </View>
      
      {unreadCount > 0 && (
        <AnimatedButton
          title="Mark All Read"
          onPress={handleMarkAllAsRead}
          style={styles.markAllButton}
          variant="outline"
          size="small"
        />
      )}
    </Animated.View>
  );

  const renderEmptyState = () => (
    <Animated.View 
      style={styles.emptyContainer}
      entering={FadeInUp.delay(400)}
    >
      <MaterialIcons name="notifications-none" size={64} color={colors.textMuted} />
      <Text style={[styles.emptyTitle, { color: colors.text }]}>
        No Notifications
      </Text>
      <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
        You're all caught up! New notifications will appear here.
      </Text>
    </Animated.View>
  );

  if (isLoading && notifications.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <LoadingSpinner size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={notifications}
        renderItem={renderNotification}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
  },
  header: {
    paddingVertical: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    marginBottom: Spacing.md,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  headerTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
  },
  unreadBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    minWidth: 24,
    alignItems: 'center',
  },
  unreadCount: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
  },
  markAllButton: {
    alignSelf: 'flex-start',
  },
  notificationCard: {
    marginBottom: Spacing.md,
  },
  unreadCard: {
    borderLeftWidth: 3,
    borderLeftColor: '#3B82F6',
  },
  notificationContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  textContent: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  notificationTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    marginBottom: Spacing.xs,
  },
  notificationBody: {
    fontSize: Typography.fontSize.sm,
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.sm,
    marginBottom: Spacing.xs,
  },
  notificationTime: {
    fontSize: Typography.fontSize.xs,
  },
  actions: {
    alignItems: 'center',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.sm,
  },
  deleteButton: {
    padding: Spacing.xs,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxxl,
    paddingHorizontal: Spacing.xl,
  },
  emptyTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: Typography.fontSize.md,
    textAlign: 'center',
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.md,
  },
});