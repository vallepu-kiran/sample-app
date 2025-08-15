import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Switch,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { MaterialIcons } from '@expo/vector-icons';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, BorderRadius, Typography } from '@/constants/Theme';
import { AppDispatch, RootState } from '@/store';
import { setFilters, fetchEvents } from '@/store/slices/eventSlice';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface EventFiltersProps {
  visible: boolean;
  onClose: () => void;
  onToggle: () => void;
}

const EVENT_TAGS = [
  'Music', 'Food', 'Sports', 'Technology', 'Art', 'Business',
  'Health', 'Education', 'Social', 'Gaming', 'Outdoor', 'Travel'
];

const EVENT_STATUSES = [
  { label: 'All Events', value: '' },
  { label: 'Upcoming', value: 'upcoming' },
  { label: 'Live Now', value: 'ongoing' },
  { label: 'Completed', value: 'completed' },
];

export const EventFilters: React.FC<EventFiltersProps> = ({
  visible,
  onClose,
  onToggle,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { filters } = useSelector((state: RootState) => state.events);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [localFilters, setLocalFilters] = useState({
    tags: filters.tags || [],
    location: filters.location || '',
    status: filters.status || '',
    radius: filters.radius || 10,
  });

  useEffect(() => {
    setLocalFilters({
      tags: filters.tags || [],
      location: filters.location || '',
      status: filters.status || '',
      radius: filters.radius || 10,
    });
  }, [filters]);

  const handleTagToggle = (tag: string) => {
    const newTags = localFilters.tags.includes(tag)
      ? localFilters.tags.filter(t => t !== tag)
      : [...localFilters.tags, tag];
    
    setLocalFilters(prev => ({ ...prev, tags: newTags }));
  };

  const handleStatusChange = (status: string) => {
    setLocalFilters(prev => ({ ...prev, status }));
  };

  const handleLocationChange = (location: string) => {
    setLocalFilters(prev => ({ ...prev, location }));
  };

  const handleRadiusChange = (radius: number) => {
    setLocalFilters(prev => ({ ...prev, radius }));
  };

  const handleApplyFilters = () => {
    dispatch(setFilters(localFilters));
    dispatch(fetchEvents({ ...localFilters, reset: true }));
    onClose();
  };

  const handleClearFilters = () => {
    const clearedFilters = {
      tags: [],
      location: '',
      status: '',
      radius: 10,
    };
    setLocalFilters(clearedFilters);
    dispatch(setFilters(clearedFilters));
    dispatch(fetchEvents({ ...clearedFilters, reset: true }));
    onClose();
  };

  const hasActiveFilters = 
    localFilters.tags.length > 0 || 
    localFilters.location.length > 0 || 
    localFilters.status.length > 0 ||
    localFilters.radius !== 10;

  return (
    <>
      {/* Filter Toggle Button */}
      <View style={styles.filterToggle}>
        <TouchableOpacity
          style={[
            styles.filterButton,
            { backgroundColor: colors.primary },
            hasActiveFilters && styles.filterButtonActive
          ]}
          onPress={onToggle}
        >
          <MaterialIcons name="filter-list" size={20} color={colors.white} />
          {hasActiveFilters && (
            <View style={[styles.filterBadge, { backgroundColor: colors.secondary }]}>
              <Text style={[styles.filterBadgeText, { color: colors.white }]}>
                !
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Filter Modal */}
      <Modal
        visible={visible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={onClose}
      >
        <View style={[styles.container, { backgroundColor: colors.background }]}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={onClose}>
              <MaterialIcons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              Filter Events
            </Text>
            <TouchableOpacity onPress={handleClearFilters}>
              <Text style={[styles.clearText, { color: colors.primary }]}>
                Clear All
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Location Filter */}
            <Card style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Location
              </Text>
              <Input
                placeholder="Enter city or location"
                value={localFilters.location}
                onChangeText={handleLocationChange}
                leftIcon={
                  <MaterialIcons name="location-on" size={20} color={colors.textSecondary} />
                }
              />
              
              <Text style={[styles.subSectionTitle, { color: colors.textSecondary }]}>
                Search Radius: {localFilters.radius} km
              </Text>
              <View style={styles.radiusContainer}>
                {[5, 10, 25, 50, 100].map(radius => (
                  <TouchableOpacity
                    key={radius}
                    style={[
                      styles.radiusButton,
                      { 
                        backgroundColor: localFilters.radius === radius 
                          ? colors.primary 
                          : colors.surface 
                      }
                    ]}
                    onPress={() => handleRadiusChange(radius)}
                  >
                    <Text style={[
                      styles.radiusText,
                      { 
                        color: localFilters.radius === radius 
                          ? colors.white 
                          : colors.text 
                      }
                    ]}>
                      {radius}km
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Card>

            {/* Status Filter */}
            <Card style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Event Status
              </Text>
              {EVENT_STATUSES.map(status => (
                <TouchableOpacity
                  key={status.value}
                  style={[
                    styles.statusOption,
                    { borderBottomColor: colors.divider }
                  ]}
                  onPress={() => handleStatusChange(status.value)}
                >
                  <Text style={[styles.statusText, { color: colors.text }]}>
                    {status.label}
                  </Text>
                  {localFilters.status === status.value && (
                    <MaterialIcons name="check" size={20} color={colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </Card>

            {/* Tags Filter */}
            <Card style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Categories
              </Text>
              <View style={styles.tagsContainer}>
                {EVENT_TAGS.map(tag => {
                  const isSelected = localFilters.tags.includes(tag);
                  return (
                    <TouchableOpacity
                      key={tag}
                      style={[
                        styles.tagButton,
                        {
                          backgroundColor: isSelected ? colors.primary : colors.surface,
                          borderColor: isSelected ? colors.primary : colors.border,
                        }
                      ]}
                      onPress={() => handleTagToggle(tag)}
                    >
                      <Text style={[
                        styles.tagButtonText,
                        { color: isSelected ? colors.white : colors.text }
                      ]}>
                        {tag}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </Card>
          </ScrollView>

          {/* Footer */}
          <View style={[styles.footer, { borderTopColor: colors.border }]}>
            <Button
              title="Apply Filters"
              onPress={handleApplyFilters}
              style={styles.applyButton}
            />
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  filterToggle: {
    position: 'absolute',
    top: 50,
    right: Spacing.md,
    zIndex: 1000,
  },
  filterButton: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  filterButtonActive: {
    transform: [{ scale: 1.1 }],
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
  },
  clearText: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.medium,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  section: {
    marginVertical: Spacing.sm,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    marginBottom: Spacing.md,
  },
  subSectionTitle: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    marginBottom: Spacing.sm,
    marginTop: Spacing.sm,
  },
  radiusContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  radiusButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  radiusText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
  },
  statusOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  statusText: {
    fontSize: Typography.fontSize.md,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  tagButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  tagButtonText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
  },
  footer: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
  },
  applyButton: {
    width: '100%',
  },
});