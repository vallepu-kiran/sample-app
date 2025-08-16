import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Text,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
// import DateTimePicker from '@react-native-community/datetimepicker';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, Spacing, Typography, BorderRadius } from '@/constants/Theme';
import { AppDispatch, RootState } from '@/store';
import { createEvent } from '@/store/slices/eventSlice';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export default function CreateEventScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { isLoading } = useSelector((state: RootState) => state.events);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    latitude: undefined as number | undefined,
    longitude: undefined as number | undefined,
    startDateTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
    endDateTime: new Date(Date.now() + 25 * 60 * 60 * 1000), // Tomorrow + 1 hour
    maxAttendees: '',
    tags: [] as string[],
    images: [] as string[],
    isPrivate: false,
    requiresApproval: false,
  });

  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [locationLoading, setLocationLoading] = useState(false);

  const [errors, setErrors] = useState({
    title: '',
    description: '',
    location: '',
    startDateTime: '',
    endDateTime: '',
  });

  const validateForm = () => {
    const newErrors = {
      title: '',
      description: '',
      location: '',
      startDateTime: '',
      endDateTime: '',
    };
    let isValid = true;

    console.log('🔍 Validating form data:', {
      title: formData.title,
      description: formData.description,
      location: formData.location,
      startDateTime: formData.startDateTime,
      endDateTime: formData.endDateTime,
    });

    if (!formData.title.trim()) {
      newErrors.title = 'Event title is required';
      isValid = false;
    } else if (formData.title.trim().length < 3) {
      newErrors.title = 'Event title must be at least 3 characters';
      isValid = false;
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Event description is required';
      isValid = false;
    } else if (formData.description.trim().length < 10) {
      newErrors.description = 'Event description must be at least 10 characters';
      isValid = false;
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Event location is required';
      isValid = false;
    } else if (formData.location.trim().length < 3) {
      newErrors.location = 'Event location must be at least 3 characters';
      isValid = false;
    }

    const now = new Date();
    if (formData.startDateTime <= now) {
      newErrors.startDateTime = 'Start date must be in the future';
      isValid = false;
    }

    if (formData.endDateTime <= formData.startDateTime) {
      newErrors.endDateTime = 'End date must be after start date';
      isValid = false;
    }

    setErrors(newErrors);
    console.log('📝 Validation result:', { isValid, errors: newErrors });
    return isValid;
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleGetCurrentLocation = async () => {
    setLocationLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Please enable location access to use this feature.');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const address = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      if (address.length > 0) {
        const addr = address[0];
        const locationString = `${addr.street || ''} ${addr.city || ''} ${addr.region || ''}`.trim();
        
        setFormData(prev => ({
          ...prev,
          location: locationString,
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        }));
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to get your location. Please try again.');
    } finally {
      setLocationLoading(false);
    }
  };

  const handleAddTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()],
      }));
      setNewTag('');
    }
  };

  const handlePickImage = async () => {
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
        aspect: [16, 9],
        quality: 0.8,
        allowsMultipleSelection: false,
      });

      if (!result.canceled && result.assets[0]) {
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, result.assets[0].uri],
        }));
        Alert.alert('Success', 'Image added to event!');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to select image');
    }
  };

  const handleRemoveImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove),
    }));
  };

  const handleSubmit = async () => {
    console.log('🔍 Form validation starting...');
    if (!validateForm()) {
      console.log('❌ Form validation failed', errors);
      return;
    }

    const eventData = {
      title: formData.title,
      description: formData.description,
      location: formData.location,
      latitude: formData.latitude,
      longitude: formData.longitude,
      date: formData.startDateTime.toISOString().split('T')[0],
      startDateTime: formData.startDateTime.toISOString(),
      endDateTime: formData.endDateTime.toISOString(),
      maxAttendees: formData.maxAttendees ? parseInt(formData.maxAttendees) : undefined,
      tags: formData.tags,
      images: formData.images,
      status: 'upcoming' as const,
      isPrivate: formData.isPrivate,
      requiresApproval: formData.requiresApproval,
    };

    console.log('📤 Sending event data:', eventData);

    try {
      const result = await dispatch(createEvent(eventData)).unwrap();
      console.log('✅ Event created successfully:', result);
      
      Alert.alert('Success', 'Event created successfully!', [
        { text: 'OK', onPress: () => router.push('/(tabs)') }
      ]);
    } catch (error) {
      console.log('❌ Event creation failed:', error);
      Alert.alert('Error', typeof error === 'string' ? error : 'Failed to create event. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <LoadingSpinner />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Card style={styles.formCard}>
            <Input
              label="Event Title"
              placeholder="What's your event called?"
              value={formData.title}
              onChangeText={(value) => handleInputChange('title', value)}
              error={errors.title}
              leftIcon={<MaterialIcons name="event" size={20} color={colors.textSecondary} />}
            />

            <Input
              label="Description"
              placeholder="Tell people about your event"
              value={formData.description}
              onChangeText={(value) => handleInputChange('description', value)}
              error={errors.description}
              multiline
              numberOfLines={4}
              leftIcon={<MaterialIcons name="description" size={20} color={colors.textSecondary} />}
            />

            <Input
              label="Location"
              placeholder="Where is your event?"
              value={formData.location}
              onChangeText={(value) => handleInputChange('location', value)}
              error={errors.location}
              leftIcon={<MaterialIcons name="location-on" size={20} color={colors.textSecondary} />}
              rightIcon={
                <Button
                  title="Current"
                  onPress={handleGetCurrentLocation}
                  variant="ghost"
                  size="small"
                  loading={locationLoading}
                />
              }
            />

            <Input
              label="Max Attendees (Optional)"
              placeholder="How many people can join?"
              value={formData.maxAttendees}
              onChangeText={(value) => handleInputChange('maxAttendees', value)}
              keyboardType="numeric"
              leftIcon={<MaterialIcons name="people" size={20} color={colors.textSecondary} />}
            />

            {/* Date and Time Pickers */}
            <Text style={[styles.sectionLabel, { color: colors.text }]}>
              Event Schedule
            </Text>
            <View style={styles.dateTimeContainer}>
              <TouchableOpacity
                onPress={() => setShowStartDatePicker(true)}
                style={[styles.dateButton, styles.enhancedDateButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
              >
                <MaterialIcons name="schedule" size={24} color={colors.primary} />
                <View style={styles.dateContent}>
                  <Text style={[styles.dateLabel, { color: colors.textSecondary }]}>
                    Starts
                  </Text>
                  <Text style={[styles.dateValue, { color: colors.text }]}>
                    {formData.startDateTime.toLocaleDateString('en-US', { 
                      weekday: 'short', 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </Text>
                  <Text style={[styles.timeValue, { color: colors.primary }]}>
                    {formData.startDateTime.toLocaleTimeString('en-US', { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </Text>
                </View>
                <MaterialIcons name="keyboard-arrow-down" size={20} color={colors.textSecondary} />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setShowEndDatePicker(true)}
                style={[styles.dateButton, styles.enhancedDateButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
              >
                <MaterialIcons name="schedule" size={24} color={colors.secondary} />
                <View style={styles.dateContent}>
                  <Text style={[styles.dateLabel, { color: colors.textSecondary }]}>
                    Ends
                  </Text>
                  <Text style={[styles.dateValue, { color: colors.text }]}>
                    {formData.endDateTime.toLocaleDateString('en-US', { 
                      weekday: 'short', 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </Text>
                  <Text style={[styles.timeValue, { color: colors.secondary }]}>
                    {formData.endDateTime.toLocaleTimeString('en-US', { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </Text>
                </View>
                <MaterialIcons name="keyboard-arrow-down" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {errors.startDateTime ? (
              <Text style={[styles.errorText, { color: colors.error }]}>
                {errors.startDateTime}
              </Text>
            ) : null}
            
            {errors.endDateTime ? (
              <Text style={[styles.errorText, { color: colors.error }]}>
                {errors.endDateTime}
              </Text>
            ) : null}

            {showStartDatePicker && (
              <View style={styles.datePickerContainer}>
                <Text style={[styles.datePickerText, { color: colors.text }]}>
                  Date picker temporarily disabled for Expo Go compatibility
                </Text>
                <Button
                  title="Close"
                  onPress={() => setShowStartDatePicker(false)}
                  variant="outline"
                />
              </View>
            )}

            {showEndDatePicker && (
              <View style={styles.datePickerContainer}>
                <Text style={[styles.datePickerText, { color: colors.text }]}>
                  Date picker temporarily disabled for Expo Go compatibility
                </Text>
                <Button
                  title="Close"
                  onPress={() => setShowEndDatePicker(false)}
                  variant="outline"
                />
              </View>
            )}

            {/* Tags Section */}
            <View style={styles.tagsSection}>
              <Input
                label="Add Tags"
                placeholder="Add a tag and press enter"
                value={newTag}
                onChangeText={setNewTag}
                onSubmitEditing={handleAddTag}
                rightIcon={
                  <Button
                    title="Add"
                    onPress={handleAddTag}
                    variant="ghost"
                    size="small"
                  />
                }
              />
              
              {formData.tags.length > 0 && (
                <View style={styles.tagsContainer}>
                  {formData.tags.map((tag, index) => (
                    <View key={index} style={[styles.tag, { backgroundColor: colors.primary + '20' }]}>
                      <Text style={[styles.tagText, { color: colors.primary }]}>{tag}</Text>
                      <TouchableOpacity onPress={() => handleRemoveTag(tag)}>
                        <MaterialIcons name="close" size={16} color={colors.primary} />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {/* Images Section */}
            <Card style={styles.imagesSection}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Event Images
              </Text>
              
              <Button
                title="Add Event Image"
                onPress={handlePickImage}
                variant="outline"
                icon={<MaterialIcons name="add-a-photo" size={20} color={colors.primary} />}
                style={styles.imageButton}
              />

              {formData.images.length > 0 && (
                <View style={styles.selectedImages}>
                  {formData.images.map((imageUri, index) => (
                    <View key={index} style={styles.selectedImageContainer}>
                      <Text style={[styles.selectedImageText, { color: colors.text }]}>
                        Image {index + 1}
                      </Text>
                      <TouchableOpacity
                        style={styles.removeImageButton}
                        onPress={() => handleRemoveImage(index)}
                      >
                        <MaterialIcons name="close" size={16} color={colors.error} />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
            </Card>

            <Button
              title="Create Event"
              onPress={handleSubmit}
              loading={isLoading}
              style={styles.submitButton}
            />
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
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
  keyboardContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
  },
  formCard: {
    marginBottom: Spacing.xl,
  },
  sectionLabel: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    marginBottom: Spacing.md,
    marginTop: Spacing.lg,
  },
  dateTimeContainer: {
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  dateButton: {
    marginBottom: Spacing.sm,
  },
  enhancedDateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    minHeight: 70,
  },
  dateContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  dateLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    marginBottom: 2,
  },
  dateValue: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    marginBottom: 2,
  },
  timeValue: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
  },
  errorText: {
    fontSize: Typography.fontSize.sm,
    marginTop: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  tagsSection: {
    marginBottom: Spacing.md,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: Spacing.sm,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: 16,
    marginRight: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  tagText: {
    fontSize: 12,
    marginRight: Spacing.xs,
  },
  imageButton: {
    marginBottom: Spacing.md,
  },
  imagesSection: {
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    marginBottom: Spacing.md,
  },
  selectedImages: {
    marginTop: Spacing.md,
  },
  selectedImageContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    backgroundColor: '#f0f0f0',
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xs,
  },
  selectedImageText: {
    fontSize: Typography.fontSize.md,
    flex: 1,
  },
  removeImageButton: {
    width: 24,
    height: 24,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButton: {
    marginTop: Spacing.lg,
  },
  datePickerContainer: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    marginVertical: Spacing.sm,
    alignItems: 'center',
  },
  datePickerText: {
    fontSize: Typography.fontSize.md,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
});