import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useSelector, useDispatch } from 'react-redux';
import { MaterialIcons } from '@expo/vector-icons';
import Animated, { FadeInDown, SlideInRight } from 'react-native-reanimated';

import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, Typography } from '@/constants/Theme';
import { RootState, AppDispatch } from '@/store';
import { setTheme } from '@/store/slices/uiSlice';

export default function SettingsScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { theme } = useSelector((state: RootState) => state.ui);

  const settingsItems = [
    {
      id: 'notifications',
      title: 'Notifications',
      icon: 'notifications',
      onPress: () => router.push('/settings/notifications'),
    },
    {
      id: 'privacy',
      title: 'Privacy & Security',
      icon: 'security',
      onPress: () => {
        // TODO: Implement privacy settings
      },
    },
    {
      id: 'account',
      title: 'Account Settings',
      icon: 'account-circle',
      onPress: () => {
        // TODO: Implement account settings
      },
    },
    {
      id: 'about',
      title: 'About',
      icon: 'info',
      onPress: () => {
        // TODO: Implement about screen
      },
    },
  ];

  const handleThemeToggle = (value: boolean) => {
    dispatch(setTheme(value ? 'dark' : 'light'));
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View 
        style={styles.header}
        entering={SlideInRight.duration(600)}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <MaterialIcons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Settings
        </Text>
      </Animated.View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Theme Setting */}
        <Animated.View 
          style={[styles.section, { backgroundColor: colors.card }]}
          entering={FadeInDown.delay(200).duration(600)}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Appearance
          </Text>
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <MaterialIcons name="palette" size={24} color={colors.primary} />
              <Text style={[styles.settingTitle, { color: colors.text }]}>
                Dark Mode
              </Text>
            </View>
            <Switch
              value={theme === 'dark'}
              onValueChange={handleThemeToggle}
              thumbColor={colors.primary}
              trackColor={{ false: colors.border, true: colors.primaryLight }}
            />
          </View>
        </Animated.View>

        {/* Settings Items */}
        <Animated.View 
          style={[styles.section, { backgroundColor: colors.card }]}
          entering={FadeInDown.delay(400).duration(600)}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            General
          </Text>
          {settingsItems.map((item, index) => (
            <TouchableOpacity
              key={item.id}
              style={styles.settingItem}
              onPress={item.onPress}
            >
              <View style={styles.settingInfo}>
                <MaterialIcons 
                  name={item.icon as any} 
                  size={24} 
                  color={colors.primary} 
                />
                <Text style={[styles.settingTitle, { color: colors.text }]}>
                  {item.title}
                </Text>
              </View>
              <MaterialIcons 
                name="chevron-right" 
                size={24} 
                color={colors.textMuted} 
              />
            </TouchableOpacity>
          ))}
        </Animated.View>

        {/* App Info */}
        <Animated.View 
          style={[styles.section, { backgroundColor: colors.card }]}
          entering={FadeInDown.delay(600).duration(600)}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            App Info
          </Text>
          <View style={styles.settingItem}>
            <Text style={[styles.settingTitle, { color: colors.textSecondary }]}>
              Version
            </Text>
            <Text style={[styles.settingValue, { color: colors.text }]}>
              1.0.0
            </Text>
          </View>
        </Animated.View>
      </ScrollView>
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
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  backButton: {
    padding: Spacing.sm,
    marginRight: Spacing.md,
  },
  headerTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  section: {
    borderRadius: 12,
    marginBottom: Spacing.lg,
    padding: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    marginBottom: Spacing.md,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.medium,
    marginLeft: Spacing.md,
  },
  settingValue: {
    fontSize: Typography.fontSize.md,
  },
});