import React, { useEffect } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
  Text,
  TouchableOpacity,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, Typography, BorderRadius } from '@/constants/Theme';
import { AppDispatch, RootState } from '@/store';
import {
  fetchNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  Notification,
} from '@/store/slices/notificationSlice';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

const NotificationCard: React.FC<{ 
  notification: Notification;
  onPress: (notification: Notification) => void;
}> = ({ notification, onPress }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const getNotificationIcon = () => {
    switch (notification.type) {
      case 'event_join':
        return 'person-add';
      case 'new_message':
        return 'message';
      case 'event_update':
        return 'event';
      case 'review':
        return 'star';
      case 'system':
        return 'info';
      default:
        return 'notifications';
    }
  };

  const getNotificationColor = () => {
    switch (notification.type) {
      case 'event_join':
        return colors.success;
      case 'new_message':
        return colors.primary;
      case 'event_update':
        return colors.secondary;
      case 'review':
        return colors.secondary;
      case 'system':
        return colors.textSecondary;
      default:
        return colors.textSecondary;
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <TouchableOpacity onPress={() => onPress(notification)} activeOpacity={0.7}>
      <Card
        style={[
          styles.notificationCard,
          { 
            backgroundColor: notification.isRead 
              ? colors.background 
              : colors.primary + '08' 
          }
        ]}
      >
        <View style={styles.notificationContent}>
          <View style={[
            styles.iconContainer,
            { backgroundColor: getNotificationColor() + '20' }
          ]}>
            <MaterialIcons
              name={getNotificationIcon()}
              size={20}
              color={getNotificationColor()}
            />
          </View>

          <View style={styles.textContainer}>
            <Text style={[
              styles.notificationTitle,
              { 
                color: colors.text,
                fontWeight: notification.isRead ? 'normal' : 'bold'
              }
            ]}>
              {notification.title}
            </Text>
            <Text style={[
              styles.notificationMessage,
              { color: colors.textSecondary }
            ]} numberOfLines={2}>
              {notification.message}
            </Text>
            <Text style={[
              styles.notificationTime,
              { color: colors.textMuted }
            ]}>
              {formatTime(notification.createdAt)}
            </Text>
          </View>

          {!notification.isRead && (
            <View style={[
              styles.unreadIndicator,
              { backgroundColor: colors.primary }
            ]} />
          )}
        </View>
      </Card>
    </TouchableOpacity>
  );
};

export default function NotificationsScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { notifications, unreadCount, isLoading } = useSelector(
    (state: RootState) => state.notifications
  );
  const { refreshing } = useSelector((state: RootState) => state.ui);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  useEffect(() => {
    dispatch(fetchNotifications({}));
  }, [dispatch]);

  const handleRefresh = () => {
    dispatch(fetchNotifications({}));
  };

  const handleNotificationPress = (notification: Notification) => {
    if (!notification.isRead) {
      dispatch(markNotificationAsRead(notification.id));
    }

    // Handle navigation based on notification type and data
    if (notification.data) {
      switch (notification.type) {
        case 'event_join':
        case 'event_update':
          if (notification.data.eventId) {
            // Navigate to event detail
            // router.push(`/event/${notification.data.eventId}`);
          }
          break;
        case 'new_message':
          if (notification.data.eventId) {
            // Navigate to chat
            // router.push(`/chat/${notification.data.eventId}`);
          }
          break;
        case 'review':
          // Navigate to profile or reviews
          break;
      }
    }
  };

  const handleMarkAllAsRead = () => {
    dispatch(markAllNotificationsAsRead());
  };

  const renderNotification = ({ item }: { item: Notification }) => (
    <NotificationCard
      notification={item}
      onPress={handleNotificationPress}
    />
  );

  const renderEmpty = () => {
    if (isLoading) return null;
    return (
      <View style={styles.emptyContainer}>
        <MaterialIcons name="notifications-none" size={64} color={colors.textMuted} />
        <Text style={[styles.emptyTitle, { color: colors.text }]}>
          No notifications yet
        </Text>
        <Text style={[styles.emptyMessage, { color: colors.textSecondary }]}>
          You&apos;ll see updates about your events and interactions here
        </Text>
      </View>
    );
  };

  const renderHeader = () => {
    if (!notifications || notifications.length === 0) return null;
    
    return (
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <View style={styles.headerContent}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            Notifications
          </Text>
          {unreadCount > 0 && (
            <View style={[styles.unreadBadge, { backgroundColor: colors.primary }]}>
              <Text style={[styles.unreadBadgeText, { color: colors.white }]}>
                {unreadCount}
              </Text>
            </View>
          )}
        </View>
        
        {unreadCount > 0 && (
          <Button
            title="Mark All Read"
            onPress={handleMarkAllAsRead}
            variant="ghost"
            size="small"
          />
        )}
      </View>
    );
  };

  if (isLoading && (!notifications || notifications.length === 0)) {
    return (
      <SafeAreaView style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <LoadingSpinner />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={notifications}
        renderItem={renderNotification}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing.notifications}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    flexGrow: 1,
    padding: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: Spacing.md,
    marginBottom: Spacing.md,
    borderBottomWidth: 1,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    marginRight: Spacing.sm,
  },
  unreadBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    minWidth: 24,
    alignItems: 'center',
  },
  unreadBadgeText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
  },
  notificationCard: {
    padding: Spacing.md,
  },
  notificationContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  textContainer: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: Typography.fontSize.md,
    marginBottom: Spacing.xs,
  },
  notificationMessage: {
    fontSize: Typography.fontSize.sm,
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.sm,
    marginBottom: Spacing.xs,
  },
  notificationTime: {
    fontSize: Typography.fontSize.xs,
  },
  unreadIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: Spacing.sm,
    marginTop: Spacing.xs,
  },
  separator: {
    height: Spacing.sm,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  emptyTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  emptyMessage: {
    fontSize: Typography.fontSize.md,
    textAlign: 'center',
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.md,
  },
});