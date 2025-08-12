import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Platform,
  ActivityIndicator,
  Pressable,
  KeyboardAvoidingView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';
import { 
  MessageSquare, 
  Send,
  Star,
  StarHalf,
} from 'lucide-react-native';
import * as Device from 'expo-device';

import { useThemeContext } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';
import { supabase } from '@/lib/supabase';
import GlassCard from '@/components/ui/GlassCard';
import BackButton from '@/components/ui/BackButton';

const EMOJIS = ['😡', '😕', '😐', '🙂', '🤩'];

const FEEDBACK_TAGS = [ 
  { label: 'UI', value: 'ui' },
  { label: 'Content', value: 'content' },
  { label: 'Bugs', value: 'bugs' },
  { label: 'Performance', value: 'performance' },
  { label: 'Other', value: 'other' },
];

export default function FeedbackScreen() {
  const { theme } = useThemeContext();
  const toast = useToast();
  const [rating, setRating] = useState<number | null>(null);
  const [selectedEmoji, setSelectedEmoji] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deviceInfo, setDeviceInfo] = useState<any>(null);
  const [selectedRating, setSelectedRating] = useState<number | null>(null);

  // Get device info on component mount
  useEffect(() => {
    const getDeviceInfo = async () => {
      try {
        let info = {
          platform: Platform.OS,
          osName: Device.osName || 'Unknown',
          osVersion: Device.osVersion || 'Unknown',
          isDevice: Device.isDevice,
          web: Platform.OS === 'web',
        };
        
        // Handle web platform
        if (Platform.OS === 'web') {
          info = {
            ...info,
            brand: 'Web Browser',
            modelName: navigator.userAgent,
            deviceName: 'Web',
          };
        } 
        // Handle native platforms
        else {
          // Use synchronous methods for native platforms
          const brand = Device.brand || 'Unknown';
          const modelName = Device.modelName || 'Unknown';
          const deviceName = Device.deviceName || 'Unknown';
          
          info = {
            ...info,
            brand,
            modelName,
            deviceName,
          };
        }
        
        console.log('Device info collected:', info);
        setDeviceInfo(info);
      } catch (error) {
        console.error('Error collecting device info:', error);
        // Fallback device info
        setDeviceInfo({
          platform: Platform.OS,
          osName: Device.osName || 'Unknown',
          osVersion: Device.osVersion || 'Unknown',
          brand: 'Unknown',
          modelName: 'Unknown',
          deviceName: 'Unknown',
          isDevice: false,
          web: Platform.OS === 'web',
        });
      }
    };

    getDeviceInfo();
  }, []);

  const handleSubmitFeedback = async () => {
    if (!selectedRating && !selectedEmoji) {
      toast.showToast('Please provide a rating or emoji', 'warning');
      return;
    }

    if (!feedbackText.trim()) {
      toast.showToast('Please provide some feedback', 'warning');
      return;
    }

    try {
      setIsSubmitting(true);

      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError) {
        throw new Error("Authentication required");
      }
      
      if (!user) {
        throw new Error("No authenticated user found");
      }

      // Submit feedback to Supabase
      const { error } = await supabase.from('feedback').insert({
        user_id: user.id,
        rating: selectedRating,
        comment: feedbackText.trim(),
        emoji_rating: selectedEmoji,
        tag: selectedTag || 'other',
        device_info: deviceInfo,
      });

      if (error) {
        throw error;
      }

      toast.showToast('Thank you for your feedback!', 'success');
      
      // Reset form
      setSelectedRating(null);
      setSelectedEmoji(null);
      setFeedbackText('');
      setSelectedTag(null);
      
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast.showToast('Failed to submit feedback. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <LinearGradient
        colors={[theme.colors.gradientStart, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 0.6 }}
        style={styles.headerGradient}
      />

      <BackButton to="/(tabs)/settings" />

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          removeClippedSubviews={false}
        >
          <Animated.View 
            entering={FadeInDown.delay(100).duration(600)}
            style={styles.header}
          >
            <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
              We'd love your feedback
            </Text>
            <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
              Help us improve your experience
            </Text>
          </Animated.View>

          <Animated.View 
            entering={FadeInUp.delay(200).duration(600)}
            style={styles.content}
          >
            <GlassCard style={styles.card}>
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
                  How would you rate your experience?
                </Text>
                
                <View style={styles.ratingContainer}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <TouchableOpacity
                      key={star}
                      onPress={() => setSelectedRating(star)}
                      style={styles.starButton}
                      activeOpacity={0.7}
                    >
                      <Star
                        size={32}
                        color={selectedRating && star <= selectedRating ? theme.colors.warning : theme.colors.textSecondary}
                        fill={selectedRating && star <= selectedRating ? theme.colors.warning : 'transparent'}
                      />
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
                  How do you feel about it?
                </Text>
                
                <View style={styles.emojiContainer}>
                  {EMOJIS.map((emoji) => (
                    <TouchableOpacity
                      key={emoji}
                      activeOpacity={0.7}
                      style={[
                        styles.emojiButton,
                        selectedEmoji === emoji && [
                          styles.selectedEmojiButton,
                          { borderColor: theme.colors.gradientEnd }
                        ],
                      ]}
                      onPress={() => setSelectedEmoji(emoji)}
                    >
                      <Text style={styles.emojiText}>{emoji}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
                  What could be better?
                </Text>
                
                <TextInput
                  style={[
                    styles.feedbackInput, 
                    { 
                      color: theme.colors.textPrimary,
                      backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                      borderColor: theme.colors.cardBorder,
                    }
                  ]}
                  placeholder="Share your thoughts..."
                  placeholderTextColor={theme.colors.placeholder}
                  multiline
                  numberOfLines={Platform.OS === 'ios' ? 6 : 1}
                  minHeight={Platform.OS === 'android' ? 120 : undefined}
                  textAlignVertical="top"
                  value={feedbackText}
                  onChangeText={setFeedbackText}
                />
              </View>

              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
                  What area needs improvement?
                </Text>
                
                <View style={styles.tagsContainer}>
                  {FEEDBACK_TAGS.map((tag) => (
                    <TouchableOpacity
                      key={tag.value}
                      activeOpacity={0.6}
                      style={[
                        styles.tagButton,
                        { 
                          backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                          borderColor: selectedTag === tag.value ? theme.colors.gradientEnd : 'transparent',
                          borderWidth: 1,
                        }
                      ]}
                      onPress={() => setSelectedTag(tag.value)}
                    >
                      <Text 
                        style={[
                          styles.tagText, 
                          { 
                            color: selectedTag === tag.value 
                              ? theme.colors.gradientEnd 
                              : theme.colors.textSecondary 
                          }
                        ]}
                      >
                        {tag.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <TouchableOpacity
                style={[
                  styles.submitButton,
                  { backgroundColor: theme.colors.gradientEnd },
                  (!selectedRating && !selectedEmoji) || !feedbackText.trim() ? styles.disabledButton : null
                ]}
                onPress={handleSubmitFeedback}
                disabled={isSubmitting || (!selectedRating && !selectedEmoji) || !feedbackText.trim()}
                activeOpacity={0.7}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <>
                    <Send color="white" size={20} style={styles.submitIcon} />
                    <Text style={styles.submitButtonText}>Submit Feedback</Text>
                  </>
                )}
              </TouchableOpacity>
            </GlassCard>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 180,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 12,
    fontFamily: Platform.select({
      ios: 'Inter-Bold',
      android: 'Inter-Bold',
      default: 'Inter-Bold, sans-serif'
    }),
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    fontFamily: Platform.select({
      ios: 'Inter-Regular',
      android: 'Inter-Regular',
      default: 'Inter-Regular, sans-serif'
    }),
  },
  content: {
    paddingHorizontal: 20,
  },
  card: {
    padding: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    fontFamily: Platform.select({
      ios: 'Inter-Bold',
      android: 'Inter-Bold',
      default: 'Inter-Bold, sans-serif'
    }),
  },
  ratingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  starButton: {
    padding: 8,
  },
  emojiContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  emojiButton: {
    width: 56,
    height: 56,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    marginHorizontal: 2,
  },
  selectedEmojiButton: {
    borderWidth: 2,
  },
  emojiText: {
    fontSize: 32,
    textAlign: 'center',
  },
  feedbackInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    minHeight: 120,
    fontSize: 16,
    fontFamily: Platform.select({
      ios: 'Inter-Regular',
      android: 'Inter-Regular',
      default: 'Inter-Regular, sans-serif'
    }),
    textAlignVertical: 'top',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  tagButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    margin: 4,
  },
  tagText: {
    fontSize: 14,
    fontFamily: Platform.select({
      ios: 'Inter-Regular',
      android: 'Inter-Regular',
      default: 'Inter-Regular, sans-serif'
    }),
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center', 
    height: 56,
    borderRadius: 28,
    marginTop: 16,
    marginBottom: 20,
  },
  disabledButton: {
    opacity: 0.5,
  },
  submitIcon: {
    marginRight: 8,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600', 
    fontFamily: Platform.select({
      ios: 'Inter-Bold',
      android: 'Inter-Bold',
      default: 'Inter-Bold, sans-serif'
    }),
  },
});