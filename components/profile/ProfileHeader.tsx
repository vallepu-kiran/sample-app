import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';

import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '@/constants/Theme';
import { SocialUser } from '@/store/slices/socialSlice';
import { FollowButton, FollowStats } from '@/components/social/FollowButton';
import { BadgeDisplay } from '@/components/profile/UserBadges';
import { AnimatedButton } from '@/components/ui/AnimatedButton';

const { width } = Dimensions.get('window');

interface ProfileHeaderProps {
  user: SocialUser;
  isCurrentUser: boolean;
  isFollowing?: boolean;
  onEditProfile?: () => void;
  onFollowersPress?: () => void;
  onFollowingPress?: () => void;
  onBadgesPress?: () => void;
  onSettingsPress?: () => void;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  user,
  isCurrentUser,
  isFollowing = false,
  onEditProfile,
  onFollowersPress,
  onFollowingPress,
  onBadgesPress,
  onSettingsPress,
}) => {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const [imageError, setImageError] = useState(false);

  const formatJoinDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  };

  const renderProfileImage = () => (
    <View style={styles.profileImageContainer}>
      <View style={[styles.profileImageBorder, { borderColor: colors.background }]}>
        <Image
          source={
            user.profilePicture && !imageError
              ? { uri: user.profilePicture }
              : require('@/assets/images/default-avatar.png')
          }
          style={styles.profileImage}
          onError={() => setImageError(true)}
        />
        {user.isVerified && (
          <View style={[styles.verifiedBadge, { backgroundColor: colors.primary }]}>
            <MaterialIcons name="verified" size={16} color={colors.white} />
          </View>
        )}
      </View>
    </View>
  );

  const renderUserInfo = () => (
    <Animated.View entering={FadeInUp.delay(400)} style={styles.userInfo}>
      <View style={styles.nameRow}>
        <Text style={[styles.userName, { color: colors.text }]}>
          {user.firstName} {user.lastName}
        </Text>
        {user.badges && user.badges.length > 0 && (
          <BadgeDisplay 
            badges={user.badges} 
            maxVisible={3} 
            size="small"
            onPress={onBadgesPress}
          />
        )}
      </View>
      
      {user.username && (
        <Text style={[styles.userHandle, { color: colors.textSecondary }]}>
          @{user.username}
        </Text>
      )}
      
      {user.bio && (
        <Text style={[styles.userBio, { color: colors.text }]}>
          {user.bio}
        </Text>
      )}
      
      <View style={styles.metaInfo}>
        {user.location && (
          <View style={styles.metaItem}>
            <MaterialIcons name="location-on" size={16} color={colors.textMuted} />
            <Text style={[styles.metaText, { color: colors.textSecondary }]}>
              {user.location}
            </Text>
          </View>
        )}
        
        <View style={styles.metaItem}>
          <MaterialIcons name="calendar-today" size={16} color={colors.textMuted} />
          <Text style={[styles.metaText, { color: colors.textSecondary }]}>
            Joined {formatJoinDate(user.joinedAt)}
          </Text>
        </View>
      </View>
    </Animated.View>
  );

  const renderStats = () => (
    <Animated.View entering={FadeInUp.delay(600)} style={styles.statsContainer}>
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: colors.text }]}>
            {user.eventsHosted}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Events Hosted
          </Text>
        </View>
        
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: colors.text }]}>
            {user.eventsAttended}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Events Attended
          </Text>
        </View>
        
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: colors.text }]}>
            {user.totalRating ? user.totalRating.toFixed(1) : '0.0'}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Rating
          </Text>
        </View>
      </View>
    </Animated.View>
  );

  const renderActions = () => (
    <Animated.View entering={FadeInUp.delay(800)} style={styles.actionsContainer}>
      {isCurrentUser ? (
        <View style={styles.currentUserActions}>
          <AnimatedButton
            title="Edit Profile"
            onPress={onEditProfile || (() => {})}
            variant="outline"
            style={styles.actionButton}
            icon={<MaterialIcons name="edit" size={16} color={colors.primary} />}
          />
          {onSettingsPress && (
            <TouchableOpacity
              style={styles.settingsButton}
              onPress={onSettingsPress}
            >
              <MaterialIcons name="settings" size={24} color={colors.text} />
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <View style={styles.otherUserActions}>
          <FollowButton
            userId={user.id}
            isFollowing={isFollowing}
            variant="primary"
            size="medium"
            style={styles.followButton}
          />
          <TouchableOpacity style={styles.messageButton}>
            <MaterialIcons name="message" size={20} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.moreButton}>
            <MaterialIcons name="more-horiz" size={20} color={colors.text} />
          </TouchableOpacity>
        </View>
      )}
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      {/* Background Gradient */}
      <LinearGradient
        colors={[colors.primary + '20', colors.background]}
        style={styles.backgroundGradient}
      />
      
      {/* Profile Content */}
      <View style={styles.content}>
        {/* Profile Image */}
        <Animated.View entering={FadeInDown.delay(200)}>
          {renderProfileImage()}
        </Animated.View>
        
        {/* User Info */}
        {renderUserInfo()}
        
        {/* Follow Stats */}
        <Animated.View entering={FadeInUp.delay(500)} style={styles.followStatsContainer}>
          <FollowStats
            followersCount={user.followersCount}
            followingCount={user.followingCount}
            onFollowersPress={onFollowersPress}
            onFollowingPress={onFollowingPress}
          />
        </Animated.View>
        
        {/* Activity Stats */}
        {renderStats()}
        
        {/* Action Buttons */}
        {renderActions()}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  backgroundGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 200,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  profileImageContainer: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  profileImageBorder: {
    borderRadius: BorderRadius.full,
    borderWidth: 4,
    padding: 4,
    position: 'relative',
    shadowColor: Shadows.medium.shadowColor,
    shadowOffset: Shadows.medium.shadowOffset,
    shadowOpacity: Shadows.medium.shadowOpacity,
    shadowRadius: Shadows.medium.shadowRadius,
    elevation: Shadows.medium.elevation,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: BorderRadius.full,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  userInfo: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  userName: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    marginRight: Spacing.sm,
  },
  userHandle: {
    fontSize: Typography.fontSize.md,
    marginBottom: Spacing.sm,
  },
  userBio: {
    fontSize: Typography.fontSize.md,
    textAlign: 'center',
    lineHeight: Typography.lineHeight.relaxed * Typography.fontSize.md,
    marginBottom: Spacing.md,
    maxWidth: width - Spacing.xxxl,
  },
  metaInfo: {
    alignItems: 'center',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  metaText: {
    fontSize: Typography.fontSize.sm,
    marginLeft: Spacing.xs,
  },
  followStatsContainer: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  statsContainer: {
    marginBottom: Spacing.lg,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    marginBottom: Spacing.xs,
  },
  statLabel: {
    fontSize: Typography.fontSize.sm,
    textAlign: 'center',
  },
  actionsContainer: {
    alignItems: 'center',
  },
  currentUserActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    marginRight: Spacing.md,
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otherUserActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  followButton: {
    marginRight: Spacing.md,
  },
  messageButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  moreButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});