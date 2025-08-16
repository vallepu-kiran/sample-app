import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  Alert,
  Share,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { MaterialIcons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';

import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, Typography, BorderRadius } from '@/constants/Theme';
import { AppDispatch } from '@/store';
import { shareEvent } from '@/store/slices/socialSlice';
import { AnimatedCard } from '@/components/ui/AnimatedCard';
import { AnimatedButton } from '@/components/ui/AnimatedButton';
import { Event } from '@/store/slices/eventSlice';

interface ShareOptionProps {
  icon: string;
  title: string;
  subtitle: string;
  onPress: () => void;
  color?: string;
}

const ShareOption: React.FC<ShareOptionProps> = ({
  icon,
  title,
  subtitle,
  onPress,
  color,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <TouchableOpacity onPress={onPress} style={styles.shareOption} activeOpacity={0.7}>
      <View style={[styles.shareIcon, { backgroundColor: (color || colors.primary) + '20' }]}>
        <MaterialIcons name={icon as any} size={24} color={color || colors.primary} />
      </View>
      <View style={styles.shareContent}>
        <Text style={[styles.shareTitle, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.shareSubtitle, { color: colors.textSecondary }]}>{subtitle}</Text>
      </View>
      <MaterialIcons name="chevron-right" size={20} color={colors.textMuted} />
    </TouchableOpacity>
  );
};

interface ShareEventModalProps {
  visible: boolean;
  onClose: () => void;
  event: Event;
}

export const ShareEventModal: React.FC<ShareEventModalProps> = ({
  visible,
  onClose,
  event,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const eventUrl = `https://localevents.app/event/${event.id}`;
  const shareText = `Check out "${event.title}" - ${event.description}\n\n${eventUrl}`;

  const handleNativeShare = async () => {
    try {
      const customMessage = message.trim() 
        ? `${message}\n\n${shareText}`
        : shareText;
        
      await Share.share({
        message: customMessage,
        url: Platform.OS === 'ios' ? eventUrl : undefined,
        title: event.title,
      });
      onClose();
    } catch (error) {
      Alert.alert('Error', 'Failed to share event');
    }
  };

  const handleCopyLink = async () => {
    try {
      await Clipboard.setStringAsync(eventUrl);
      Alert.alert('Copied!', 'Event link copied to clipboard');
      onClose();
    } catch (error) {
      Alert.alert('Error', 'Failed to copy link');
    }
  };

  const handleInternalShare = async () => {
    if (!message.trim()) {
      Alert.alert('Message Required', 'Please add a message to share with the community');
      return;
    }

    setIsLoading(true);
    try {
      await dispatch(shareEvent({ eventId: event.id, message: message.trim() })).unwrap();
      Alert.alert('Shared!', 'Event shared with the community');
      setMessage('');
      onClose();
    } catch (error) {
      Alert.alert('Error', 'Failed to share event');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Header */}
        <Animated.View 
          style={[styles.header, { borderBottomColor: colors.border }]}
          entering={FadeInDown.delay(200)}
        >
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <MaterialIcons name="close" size={24} color={colors.text} />
          </TouchableOpacity>
          
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            Share Event
          </Text>
          
          <View style={styles.headerSpacer} />
        </Animated.View>

        {/* Event Preview */}
        <Animated.View entering={FadeInUp.delay(400)}>
          <AnimatedCard style={styles.eventCard} variant="elevated">
            <Text style={[styles.eventTitle, { color: colors.text }]}>
              {event.title}
            </Text>
            <Text style={[styles.eventDescription, { color: colors.textSecondary }]} numberOfLines={2}>
              {event.description}
            </Text>
            <View style={styles.eventMeta}>
              <MaterialIcons name="event" size={16} color={colors.textMuted} />
              <Text style={[styles.eventDate, { color: colors.textMuted }]}>
                {new Date(event.date).toLocaleDateString()}
              </Text>
            </View>
          </AnimatedCard>
        </Animated.View>

        {/* Share Options */}
        <Animated.View entering={FadeInUp.delay(600)}>
          <AnimatedCard style={styles.shareCard} variant="elevated">
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Share Options
            </Text>
            
            <ShareOption
              icon="share"
              title="Share Externally"
              subtitle="Share via messaging, social media, or other apps"
              onPress={handleNativeShare}
            />
            
            <ShareOption
              icon="link"
              title="Copy Link"
              subtitle="Copy event link to clipboard"
              onPress={handleCopyLink}
              color="#10B981"
            />
          </AnimatedCard>
        </Animated.View>

        {/* Community Share */}
        <Animated.View entering={FadeInUp.delay(800)}>
          <AnimatedCard style={styles.communityCard} variant="elevated">
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Share with Community
            </Text>
            <Text style={[styles.communitySubtitle, { color: colors.textSecondary }]}>
              Share this event with your followers in the app
            </Text>
            
            <TextInput
              style={[
                styles.messageInput,
                {
                  backgroundColor: colors.surface,
                  color: colors.text,
                  borderColor: colors.border,
                }
              ]}
              placeholder="Add a message about why you're sharing this event..."
              placeholderTextColor={colors.textMuted}
              value={message}
              onChangeText={setMessage}
              multiline
              numberOfLines={3}
              maxLength={280}
            />
            
            <AnimatedButton
              title="Share with Community"
              onPress={handleInternalShare}
              loading={isLoading}
              disabled={!message.trim()}
              style={styles.shareButton}
              icon="group"
            />
          </AnimatedCard>
        </Animated.View>
      </SafeAreaView>
    </Modal>
  );
};

interface ShareButtonProps {
  event: Event;
  variant?: 'icon' | 'button';
  size?: 'small' | 'medium' | 'large';
  style?: any;
}

export const ShareButton: React.FC<ShareButtonProps> = ({
  event,
  variant = 'icon',
  size = 'medium',
  style,
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const handlePress = () => {
    setModalVisible(true);
  };

  if (variant === 'icon') {
    return (
      <>
        <TouchableOpacity
          style={[styles.iconButton, style]}
          onPress={handlePress}
          activeOpacity={0.7}
        >
          <MaterialIcons name="share" size={20} color={colors.text} />
        </TouchableOpacity>
        
        <ShareEventModal
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
          event={event}
        />
      </>
    );
  }

  return (
    <>
      <AnimatedButton
        title="Share"
        onPress={handlePress}
        variant="outline"
        size={size}
        icon="share"
        style={style}
      />
      
      <ShareEventModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        event={event}
      />
    </>
  );
};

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
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
  },
  headerSpacer: {
    width: 40,
  },
  eventCard: {
    margin: Spacing.lg,
    marginBottom: Spacing.md,
  },
  eventTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    marginBottom: Spacing.xs,
  },
  eventDescription: {
    fontSize: Typography.fontSize.md,
    marginBottom: Spacing.md,
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.md,
  },
  eventMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  eventDate: {
    fontSize: Typography.fontSize.sm,
    marginLeft: Spacing.xs,
  },
  shareCard: {
    margin: Spacing.lg,
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  communityCard: {
    margin: Spacing.lg,
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    marginBottom: Spacing.md,
  },
  communitySubtitle: {
    fontSize: Typography.fontSize.sm,
    marginBottom: Spacing.lg,
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.sm,
  },
  shareOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  shareIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  shareContent: {
    flex: 1,
  },
  shareTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    marginBottom: Spacing.xs,
  },
  shareSubtitle: {
    fontSize: Typography.fontSize.sm,
  },
  messageInput: {
    borderWidth: 1,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontSize: Typography.fontSize.md,
    textAlignVertical: 'top',
    minHeight: 80,
    marginBottom: Spacing.lg,
  },
  shareButton: {
    marginTop: Spacing.sm,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});