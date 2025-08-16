import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  Alert,
  ScrollView,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { MaterialIcons } from '@expo/vector-icons';

import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, Typography, BorderRadius } from '@/constants/Theme';
import { AppDispatch, RootState } from '@/store';
import { 
  updateNotificationSettings, 
  registerForPushNotifications,
  sendTestNotification,
  NotificationSettings as SettingsType 
} from '@/store/slices/notificationSlice';
import { AnimatedCard } from '@/components/ui/AnimatedCard';
import { AnimatedButton } from '@/components/ui/AnimatedButton';

interface SettingItemProps {
  title: string;
  description: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  icon: string;
  disabled?: boolean;
}

const SettingItem: React.FC<SettingItemProps> = ({
  title,
  description,
  value,
  onValueChange,
  icon,
  disabled = false,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <View style={[styles.settingItem, disabled && styles.disabledItem]}>
      <View style={styles.settingIcon}>
        <MaterialIcons 
          name={icon as any} 
          size={24} 
          color={disabled ? colors.textMuted : colors.primary} 
        />
      </View>
      
      <View style={styles.settingContent}>
        <Text style={[
          styles.settingTitle, 
          { color: disabled ? colors.textMuted : colors.text }
        ]}>
          {title}
        </Text>
        <Text style={[
          styles.settingDescription, 
          { color: disabled ? colors.textMuted : colors.textSecondary }
        ]}>
          {description}
        </Text>
      </View>
      
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ 
          false: colors.border, 
          true: colors.primary + '40' 
        }}
        thumbColor={value ? colors.primary : colors.textMuted}
      />
    </View>
  );
};

export const NotificationSettings: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { 
    settings, 
    permissionGranted, 
    expoPushToken, 
    isLoading 
  } = useSelector((state: RootState) => state.notifications);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [localSettings, setLocalSettings] = useState<SettingsType>(settings);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const handleSettingChange = (key: keyof SettingsType, value: boolean) => {
    const newSettings = { ...localSettings, [key]: value };
    setLocalSettings(newSettings);
    setHasChanges(true);
    
    // Auto-save after a short delay
    setTimeout(() => {
      dispatch(updateNotificationSettings({ [key]: value }));
      setHasChanges(false);
    }, 500);
  };

  const handleEnablePushNotifications = async () => {
    try {
      await dispatch(registerForPushNotifications()).unwrap();
      Alert.alert('Success', 'Push notifications have been enabled!');
    } catch (error) {
      Alert.alert('Error', error as string);
    }
  };

  const handleSendTestNotification = async () => {
    try {
      await dispatch(sendTestNotification()).unwrap();
      Alert.alert('Test Sent', 'Check your notifications!');
    } catch (error) {
      Alert.alert('Error', 'Failed to send test notification');
    }
  };

  const renderPermissionSection = () => (
    <Animated.View entering={FadeInDown.delay(200)}>
      <AnimatedCard style={styles.permissionCard} variant="elevated">
        <View style={styles.permissionHeader}>
          <MaterialIcons 
            name={permissionGranted ? "notifications-active" : "notifications-off"} 
            size={32} 
            color={permissionGranted ? colors.success : colors.error} 
          />
          <View style={styles.permissionText}>
            <Text style={[styles.permissionTitle, { color: colors.text }]}>
              Push Notifications
            </Text>
            <Text style={[styles.permissionStatus, { 
              color: permissionGranted ? colors.success : colors.error 
            }]}>
              {permissionGranted ? 'Enabled' : 'Disabled'}
            </Text>
          </View>
        </View>
        
        <Text style={[styles.permissionDescription, { color: colors.textSecondary }]}>
          {permissionGranted 
            ? 'You will receive push notifications for your enabled preferences.'
            : 'Enable push notifications to receive real-time updates about your events and activities.'
          }
        </Text>
        
        {!permissionGranted && (
          <AnimatedButton
            title="Enable Push Notifications"
            onPress={handleEnablePushNotifications}
            style={styles.enableButton}
            icon={<MaterialIcons name="notifications" size={16} color={colors.white} />}
            loading={isLoading}
          />
        )}
        
        {permissionGranted && expoPushToken && (
          <AnimatedButton
            title="Send Test Notification"
            onPress={handleSendTestNotification}
            style={styles.testButton}
            variant="outline"
            size="small"
            icon={<MaterialIcons name="send" size={16} color={colors.primary} />}
          />
        )}
      </AnimatedCard>
    </Animated.View>
  );

  const renderSettingsSection = () => (
    <Animated.View entering={FadeInDown.delay(400)}>
      <AnimatedCard style={styles.settingsCard} variant="elevated">
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Notification Preferences
        </Text>
        
        <SettingItem
          title="Event Joins"
          description="Get notified when someone joins your events"
          value={localSettings.eventJoins}
          onValueChange={(value) => handleSettingChange('eventJoins', value)}
          icon="group-add"
          disabled={!permissionGranted}
        />
        
        <SettingItem
          title="Event Updates"
          description="Receive updates about events you've joined"
          value={localSettings.eventUpdates}
          onValueChange={(value) => handleSettingChange('eventUpdates', value)}
          icon="event"
          disabled={!permissionGranted}
        />
        
        <SettingItem
          title="Chat Messages"
          description="Get notified about new messages in event chats"
          value={localSettings.chatMessages}
          onValueChange={(value) => handleSettingChange('chatMessages', value)}
          icon="chat"
          disabled={!permissionGranted}
        />
        
        <SettingItem
          title="Reviews Received"
          description="Know when your events receive new reviews"
          value={localSettings.reviewsReceived}
          onValueChange={(value) => handleSettingChange('reviewsReceived', value)}
          icon="star"
          disabled={!permissionGranted}
        />
        
        <SettingItem
          title="Event Reminders"
          description="Receive reminders about upcoming events"
          value={localSettings.eventReminders}
          onValueChange={(value) => handleSettingChange('eventReminders', value)}
          icon="schedule"
          disabled={!permissionGranted}
        />
      </AnimatedCard>
    </Animated.View>
  );

  const renderDeliverySection = () => (
    <Animated.View entering={FadeInDown.delay(600)}>
      <AnimatedCard style={styles.deliveryCard} variant="elevated">
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Delivery Methods
        </Text>
        
        <SettingItem
          title="Push Notifications"
          description="Receive notifications on your device"
          value={localSettings.pushNotifications}
          onValueChange={(value) => handleSettingChange('pushNotifications', value)}
          icon="notifications"
          disabled={!permissionGranted}
        />
        
        <SettingItem
          title="Email Notifications"
          description="Receive notifications via email"
          value={localSettings.emailNotifications}
          onValueChange={(value) => handleSettingChange('emailNotifications', value)}
          icon="email"
        />
      </AnimatedCard>
    </Animated.View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Animated.View entering={FadeInUp.delay(100)} style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Notification Settings
        </Text>
        <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
          Customize how and when you receive notifications
        </Text>
      </Animated.View>
      
      {renderPermissionSection()}
      {renderSettingsSection()}
      {renderDeliverySection()}
      
      <View style={styles.footer} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
  },
  headerTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    marginBottom: Spacing.xs,
  },
  headerSubtitle: {
    fontSize: Typography.fontSize.md,
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.md,
  },
  permissionCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  permissionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  permissionText: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  permissionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
  },
  permissionStatus: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
  },
  permissionDescription: {
    fontSize: Typography.fontSize.md,
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.md,
    marginBottom: Spacing.lg,
  },
  enableButton: {
    marginTop: Spacing.sm,
  },
  testButton: {
    marginTop: Spacing.sm,
    alignSelf: 'flex-start',
  },
  settingsCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  deliveryCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    marginBottom: Spacing.lg,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  disabledItem: {
    opacity: 0.6,
  },
  settingIcon: {
    width: 40,
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  settingContent: {
    flex: 1,
    marginRight: Spacing.md,
  },
  settingTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    marginBottom: Spacing.xs,
  },
  settingDescription: {
    fontSize: Typography.fontSize.sm,
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.sm,
  },
  footer: {
    height: Spacing.xxxl,
  },
});