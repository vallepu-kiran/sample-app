import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '@/constants/Theme';
import { AppDispatch, RootState } from '@/store';
import { logout } from '@/store/slices/minimalAuthSlice';
import { setTheme } from '@/store/slices/uiSlice';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { HealthCheck } from '@/components/debug/HealthCheck';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { UserBadges } from '@/components/profile/UserBadges';
import { SocialUser } from '@/store/slices/socialSlice';

interface ProfileSectionProps {
  title: string;
  children: React.ReactNode;
}

const ProfileSection: React.FC<ProfileSectionProps> = ({ title, children }) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <Card style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        {title}
      </Text>
      {children}
    </Card>
  );
};

interface SettingItemProps {
  icon: string;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  rightComponent?: React.ReactNode;
  showArrow?: boolean;
}

const SettingItem: React.FC<SettingItemProps> = ({
  icon,
  title,
  subtitle,
  onPress,
  rightComponent,
  showArrow = true,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <TouchableOpacity
      style={[styles.settingItem, { borderBottomColor: colors.divider }]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.settingLeft}>
        <MaterialIcons name={icon as any} size={24} color={colors.textSecondary} />
        <View style={styles.settingText}>
          <Text style={[styles.settingTitle, { color: colors.text }]}>
            {title}
          </Text>
          {subtitle && (
            <Text style={[styles.settingSubtitle, { color: colors.textSecondary }]}>
              {subtitle}
            </Text>
          )}
        </View>
      </View>
      
      <View style={styles.settingRight}>
        {rightComponent}
        {showArrow && onPress && (
          <MaterialIcons
            name="chevron-right"
            size={24}
            color={colors.textSecondary}
          />
        )}
      </View>
    </TouchableOpacity>
  );
};

export default function ProfileScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { user, isLoading, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const { theme } = useSelector((state: RootState) => state.ui);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  // Debug logging
  console.log('ProfileScreen - user:', user ? 'loaded' : 'null');
  console.log('ProfileScreen - isLoading:', isLoading);
  console.log('ProfileScreen - isAuthenticated:', isAuthenticated);

  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    bio: '',
    interests: [] as string[],
  });

  // Update form data when user data is loaded
  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        bio: user.bio || '',
        interests: user.interests || [],
      });
    }
  }, [user]);

  const handleEditProfile = () => {
    setEditMode(true);
  };

  const handleSaveProfile = async () => {
    try {
      // Simulate API call - replace with actual implementation
      console.log('Updating profile with data:', formData);
      
      // Here you would dispatch an updateProfile action to your auth slice
      // dispatch(updateProfile(formData));
      
      // For now, just simulate success
      setTimeout(() => {
        setEditMode(false);
        Alert.alert('Success', 'Profile updated successfully!');
      }, 1000);
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  const handleCancelEdit = () => {
    setFormData({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      bio: user?.bio || '',
      interests: user?.interests || [],
    });
    setEditMode(false);
  };

  const handleChangeProfilePicture = async () => {
    try {
      // Request permission to access media library
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please grant permission to access your photo library');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        try {
          // Simulate upload - replace with actual implementation
          console.log('Uploading profile picture:', result.assets[0].uri);
          
          // Here you would:
          // 1. Upload image to your server/cloud storage
          // 2. Get the URL back
          // 3. Update user profile with new picture URL
          // dispatch(updateProfilePicture(result.assets[0].uri));
          
          Alert.alert('Success', 'Profile picture updated!');
        } catch (error) {
          Alert.alert('Error', 'Failed to update profile picture');
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to select image');
    }
  };

  const handleThemeToggle = (value: boolean) => {
    dispatch(setTheme(value ? 'dark' : 'light'));
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            dispatch(logout());
            router.replace('/auth/login');
          },
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <LoadingSpinner />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading profile...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!user) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.errorContainer}>
          <MaterialIcons name="error-outline" size={64} color={colors.error} />
          <Text style={[styles.errorTitle, { color: colors.text }]}>
            Profile Unavailable
          </Text>
          <Text style={[styles.errorMessage, { color: colors.textSecondary }]}>
            Unable to load your profile. Please try logging out and back in.
          </Text>
          <Button
            title="Logout"
            onPress={() => {
              dispatch(logout());
              router.replace('/auth/login');
            }}
            variant="outline"
            style={{ marginTop: Spacing.lg }}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Enhanced Profile Header */}
        <ProfileHeader
          user={{
            ...user,
            username: user.email?.split('@')[0] || 'user',
            bio: user.bio || '',
            location: user.location || '',
            badges: (user.badges || []).map((badge, index) => ({ 
              id: index, 
              type: 'verified' as const,
              name: badge, 
              description: `Badge: ${badge}`,
              icon: 'star', 
              color: '#FFD700',
              earnedAt: new Date().toISOString()
            })),
            followersCount: user.followersCount || 0,
            followingCount: user.followingCount || 0,
            eventsHosted: user.eventsHosted || 0,
            eventsAttended: user.eventsAttended || 0,
            totalRating: user.averageRating || 0,
            joinedAt: user.createdAt || new Date().toISOString(),
          } as SocialUser}
          isCurrentUser={true}
          onEditProfile={handleEditProfile}
          onSettingsPress={() => router.push('/settings')}
        />

        {/* Profile Details */}
        <ProfileSection title="Profile Information">
          {editMode ? (
            <View style={styles.editForm}>
              <Input
                label="First Name"
                value={formData.firstName}
                onChangeText={(value) => setFormData(prev => ({ ...prev, firstName: value }))}
              />
              <Input
                label="Last Name"
                value={formData.lastName}
                onChangeText={(value) => setFormData(prev => ({ ...prev, lastName: value }))}
              />
              <Input
                label="Bio"
                value={formData.bio}
                onChangeText={(value) => setFormData(prev => ({ ...prev, bio: value }))}
                multiline
                numberOfLines={3}
              />
              
              <View style={styles.editActions}>
                <Button
                  title="Cancel"
                  onPress={handleCancelEdit}
                  variant="outline"
                  style={styles.editButton}
                />
                <Button
                  title="Save"
                  onPress={handleSaveProfile}
                  style={styles.editButton}
                />
              </View>
            </View>
          ) : (
            <View style={styles.profileInfo}>
              <Text style={[styles.bioText, { color: colors.textSecondary }]}>
                {user.bio || 'No bio added yet'}
              </Text>
            </View>
          )}
        </ProfileSection>

        {/* Backend Status */}
        <ProfileSection title="Backend Status">
          <HealthCheck />
        </ProfileSection>

        {/* App Settings */}
        <ProfileSection title="App Settings">
          <SettingItem
            icon="dark-mode"
            title="Dark Mode"
            subtitle={theme === 'dark' ? 'Enabled' : 'Disabled'}
            rightComponent={
              <Switch
                value={theme === 'dark'}
                onValueChange={handleThemeToggle}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={colors.white}
              />
            }
            showArrow={false}
          />
          
          <SettingItem
            icon="notifications"
            title="Notifications"
            subtitle="Manage notification preferences"
            onPress={() => router.push('/settings/notifications')}
          />
          
          <SettingItem
            icon="privacy-tip"
            title="Privacy"
            subtitle="Control your privacy settings"
            onPress={() => {/* Navigate to privacy settings */}}
          />
        </ProfileSection>

        {/* Account Actions */}
        <ProfileSection title="Account">
          <SettingItem
            icon="help"
            title="Help & Support"
            subtitle="Get help or contact support"
            onPress={() => {/* Navigate to help */}}
          />
          
          <SettingItem
            icon="info"
            title="About"
            subtitle="App version and information"
            onPress={() => {/* Navigate to about */}}
          />
          
          <SettingItem
            icon="logout"
            title="Logout"
            subtitle="Sign out of your account"
            onPress={handleLogout}
            showArrow={false}
          />
        </ProfileSection>

        <View style={styles.footerSpace} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  avatarSection: {
    position: 'relative',
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: BorderRadius.full,
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  userInfo: {
    alignItems: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  userName: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
  },
  verifiedIcon: {
    marginLeft: Spacing.xs,
  },
  userEmail: {
    fontSize: Typography.fontSize.md,
    marginBottom: Spacing.xs,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  ratingText: {
    fontSize: Typography.fontSize.sm,
    marginLeft: Spacing.xs,
  },
  userRole: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    marginBottom: Spacing.md,
  },
  editForm: {
    marginBottom: Spacing.md,
  },
  editActions: {
    flexDirection: 'row',
    marginTop: Spacing.md,
  },
  editButton: {
    flex: 1,
    marginHorizontal: Spacing.xs,
  },
  profileInfo: {
    marginBottom: Spacing.md,
  },
  bioText: {
    fontSize: Typography.fontSize.md,
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.md,
    marginBottom: Spacing.sm,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingText: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  settingTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.medium,
  },
  settingSubtitle: {
    fontSize: Typography.fontSize.sm,
    marginTop: 2,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerSpace: {
    height: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  loadingText: {
    marginTop: Spacing.md,
    fontSize: Typography.fontSize.md,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  errorTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  errorMessage: {
    fontSize: Typography.fontSize.md,
    textAlign: 'center',
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.md,
  },
});