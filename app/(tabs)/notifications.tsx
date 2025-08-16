import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { router } from 'expo-router';
// import * as Notifications from 'expo-notifications'; // Disabled for Expo Go compatibility
import Animated, { FadeInUp } from 'react-native-reanimated';
import { MaterialIcons } from '@expo/vector-icons';

import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, Typography } from '@/constants/Theme';
import { AppDispatch, RootState } from '@/store';
import { 
  registerForPushNotifications,
  addNotification,
  PushNotification 
} from '@/store/slices/notificationSlice';
import { NotificationList } from '@/components/notifications/NotificationList';

export default function NotificationsScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { permissionGranted } = useSelector((state: RootState) => state.notifications);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  // const notificationListener = useRef<Notifications.Subscription>();
  // const responseListener = useRef<Notifications.Subscription>();

  useEffect(() => {
    // Notification setup disabled for Expo Go compatibility
    // Register for push notifications on mount
    // if (!permissionGranted) {
    //   dispatch(registerForPushNotifications());
    // }

    // Set up notification listeners - disabled for Expo Go
    // notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
    //   // Handle notification received while app is in foreground
    //   const pushNotification: PushNotification = {
    //     id: Date.now(), // Temporary ID, should come from backend
    //     userId: 0, // Should come from notification data
    //     title: notification.request.content.title || 'New Notification',
    //     body: notification.request.content.body || '',
    //     data: notification.request.content.data,
    //     type: notification.request.content.data?.type || 'general',
    //     read: false,
    //     createdAt: new Date().toISOString(),
    //     eventId: notification.request.content.data?.eventId,
    //     senderId: notification.request.content.data?.senderId,
    //   };
    //   
    //   dispatch(addNotification(pushNotification));
    // });

    // responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
    //   // Handle notification tap
    //   const data = response.notification.request.content.data;
    //   
    //   if (data?.eventId) {
    //     router.push(`/event/${data.eventId}`);
    //   } else if (data?.chatId) {
    //     router.push(`/chat/${data.chatId}`);
    //   }
    // });

    // return () => {
    //   if (notificationListener.current) {
    //     Notifications.removeNotificationSubscription(notificationListener.current);
    //   }
    //   if (responseListener.current) {
    //     Notifications.removeNotificationSubscription(responseListener.current);
    //   }
    // };
  }, [dispatch, permissionGranted]);

  const handleNotificationPress = (notification: PushNotification) => {
    // Navigate based on notification type and data
    if (notification.eventId) {
      router.push(`/event/${notification.eventId}`);
    } else if (notification.type === 'chat_message' && notification.data?.chatId) {
      router.push(`/chat/${notification.data.chatId}`);
    }
  };

  const handleSettingsPress = () => {
    router.push('/settings/notifications');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <Animated.View 
        style={[styles.header, { borderBottomColor: colors.border }]}
        entering={FadeInUp.delay(100)}
      >
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Notifications
        </Text>
        
        <TouchableOpacity 
          onPress={handleSettingsPress}
          style={styles.settingsButton}
        >
          <MaterialIcons name="settings" size={24} color={colors.text} />
        </TouchableOpacity>
      </Animated.View>

      {/* Notification List */}
      <NotificationList onNotificationPress={handleNotificationPress} />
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
  },
  headerTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});