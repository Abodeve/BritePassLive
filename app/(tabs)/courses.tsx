import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  useWindowDimensions,
  Platform,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeInUp,
  FadeIn,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { Bell, Mail, Sparkles, ExternalLink } from 'lucide-react-native';
import { Clock, Award, GraduationCap } from 'lucide-react-native';
import { router, useFocusEffect } from 'expo-router';

import { useThemeContext } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';
import { useProfile } from '@/hooks/useProfile';
import { useLevel } from '@/context/LevelContext';
import { useSyncedPremiumInsights } from '@/hooks/useSyncedPremiumInsights';
import GlassCard from '@/components/ui/GlassCard';
import GradientButton from '@/components/ui/GradientButton';
import BackButton from '@/components/ui/BackButton';
import UpgradePrompt from '@/components/ui/UpgradePrompt';
import Tooltip from '@/components/ui/Tooltip';
import { supabase } from '@/lib/supabase';

// Fallback course images if none provided in the API response
const FALLBACK_IMAGES = [
  'https://images.pexels.com/photos/3183150/pexels-photo-3183150.jpeg',
  'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg',
  'https://images.pexels.com/photos/1181671/pexels-photo-1181671.jpeg',
  'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg',
  'https://images.pexels.com/photos/1181244/pexels-photo-1181244.jpeg',
];

export default function CoursesScreen() {
  const { theme } = useThemeContext();
  const toast = useToast();
  const { level } = useLevel();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const columns = isTablet ? 2 : 1;
  const cardWidth = isTablet ? (width - 72) / 2 : width - 40;
  const [isPremium, setIsPremium] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const { premiumInsights, loading: insightsLoading, refreshInsights } = useSyncedPremiumInsights(userId);

  // Animation values
  const sparkle = useSharedValue(0);
  const pulse = useSharedValue(1);

  useEffect(() => {
    sparkle.value = withRepeat(withTiming(360, { duration: 8000 }), -1, false);
    pulse.value = withRepeat(withTiming(1.02, { duration: 3000 }), -1, true);
  }, []);

  const sparkleStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${sparkle.value}deg` }],
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  useEffect(() => {
    setIsPremium(level === 'premium' || level === 'pro');
    
    const fetchUserId = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
      }
    };
    
    fetchUserId();
  }, [level]);

  // Add useFocusEffect to refresh insights when screen is focused
  useFocusEffect(
    useCallback(() => {
      if (userId) {
        refreshInsights();
      }
    }, [userId, refreshInsights])
  );

  const handleOpenCourse = async (link: string) => {
    try {
      const supported = await Linking.canOpenURL(link);
      
      if (supported) {
        await Linking.openURL(link);
      } else {
        toast.showToast(`Cannot open URL: ${link}`, 'error');
      }
    } catch (error) {
      toast.showToast('An error occurred while opening the link', 'error');
    }
  };

  const handleRunPremiumAnalysis = () => {
    router.push('/(tabs)/value');
  };

  const isMatchedToDreamJob = (reason: string | undefined | null): boolean => {
    if (!reason || typeof reason !== 'string') {
      return false;
    }
    const reasonLower = reason.toLowerCase();
    return reasonLower.includes('dream') || 
           reasonLower.includes('leadership') || 
           reasonLower.includes('leader');
  };

  if (!isPremium) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <LinearGradient
          colors={[theme.colors.gradientStart, 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 0.6 }}
          style={styles.headerGradient}
        />
        <BackButton />
        <View style={styles.upgradeContainer}>
          <UpgradePrompt
            requiredLevel="premium"
            title="Unlock Premium Courses"
            description="Upgrade to Premium to access personalized course recommendations tailored to your career goals and skill gaps."
          />
        </View>
      </View>
    );
  }

  if (insightsLoading) {
    return (
      <View style={[styles.container, styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <LinearGradient
          colors={[theme.colors.gradientStart, 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 0.6 }}
          style={styles.headerGradient}
        />
        <BackButton />
        <ActivityIndicator size="large" color={theme.colors.gradientEnd} />
      </View>
    );
  }

  console.log('Recommended Courses:', premiumInsights?.recommended_courses);

 if (
  !Array.isArray(premiumInsights?.recommended_courses) ||
  premiumInsights.recommended_courses.length === 0 ||
  premiumInsights.recommended_courses.every(course =>
    ['beauty', 'cosmetology', 'hair', 'makeup'].some(keyword =>
      (course.provider?.toLowerCase().includes(keyword) || course.course_name?.toLowerCase().includes(keyword))
    )
  )
) {
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <LinearGradient
        colors={[theme.colors.gradientStart, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 0.6 }}
        style={styles.headerGradient}
      />
      <BackButton />
      <View style={styles.emptyStateContainer}>
        <GlassCard style={styles.emptyStateCard}>
          <GraduationCap color={theme.colors.gradientEnd} size={48} style={styles.emptyStateIcon} />
          <Text style={[styles.emptyStateTitle, { color: theme.colors.textPrimary }]}>
            No Relevant Course Matches
          </Text>
          <Text style={[styles.emptyStateDescription, { color: theme.colors.textSecondary }]}>
            We couldn’t find suitable courses for your profile right now. Try updating your skills or running a new Premium Analysis later.
          </Text>
          <GradientButton
            title="Refresh Analysis"
            onPress={handleRunPremiumAnalysis}
            style={styles.emptyStateButton}
          />
        </GlassCard>
      </View>
    </View>
  );
}
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Background Elements */}
      <LinearGradient
        colors={[theme.colors.gradientStart, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 0.6 }}
        style={styles.headerGradient}
      />

      {/* Floating Elements */}
      <Animated.View style={[
        styles.floatingElement, 
        styles.element1, 
        pulseStyle, 
        { backgroundColor: theme.isDark ? '#22D3EE' : 'rgba(34, 211, 238, 0.2)' }
      ]} />
      <Animated.View style={[
        styles.floatingElement, 
        styles.element2, 
        sparkleStyle, 
        { backgroundColor: theme.isDark ? '#059669' : 'rgba(5, 150, 105, 0.2)' }
      ]} />

      <BackButton />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          entering={FadeIn.delay(100).duration(600)}
          style={styles.header}
        >
          <Text style={[
            styles.title,
            {
              color: theme.colors.textPrimary,
              fontFamily: Platform.select({
                ios: 'Inter-Bold',
                android: 'Inter-Bold',
                default: 'Inter-Bold, sans-serif'
              })
            }
          ]}>
            Recommended Courses
            <Tooltip
              content="Courses tailored to your skills, experience, and career goals."
              position="right"
              style={{ marginLeft: 8 }}
            />
          </Text>
          <Text style={[
            styles.subtitle,
            {
              color: theme.colors.textSecondary,
              fontFamily: Platform.select({
                ios: 'Inter-Regular',
                android: 'Inter-Regular',
                default: 'Inter-Regular, sans-serif'
              })
            }
          ]}>
            Boost your career with these recommended learning paths
          </Text>
        </Animated.View>

        <View style={styles.coursesGrid}>
          {premiumInsights.recommended_courses.map((course, index) => (
            <Animated.View
              key={`course-${index}`}
              entering={FadeInUp.delay(index * 100).duration(600)}
              style={[
                styles.cardWrapper,
                { width: cardWidth },
              ]}
            >
              <GlassCard style={[styles.card, styles.enhancedCard]}>
                <LinearGradient
                  colors={theme.isDark 
                    ? ['rgba(16, 185, 129, 0.1)', 'rgba(5, 150, 105, 0.05)']
                    : ['rgba(16, 185, 129, 0.05)', 'rgba(5, 150, 105, 0.02)']}
                  style={styles.cardGradient}
                />
                
                <Image
                  source={{ uri: course.thumbnail || FALLBACK_IMAGES[index % FALLBACK_IMAGES.length] }}
                  style={styles.thumbnail}
                />
                
                {isMatchedToDreamJob(course.reason) && (
                  <Animated.View 
                    entering={FadeIn.delay(200 + (index * 100)).duration(400)}
                    style={[styles.matchBadge, styles.enhancedBadge]}
                  >
                    <LinearGradient
                      colors={['rgba(124, 58, 237, 0.9)', 'rgba(139, 92, 246, 0.8)']}
                      style={styles.badgeGradient}
                    />
                    <Award color="#FFFFFF" size={14} />
                    <Text style={styles.matchText}>Matched to your dream job</Text>
                    <Tooltip
                      content="This course directly aligns with your stated career aspirations."
                      position="top"
                      size="small"
                      style={{ marginLeft: 4 }}
                    />
                  </Animated.View>
                )}

                <View style={styles.cardContent}>
                  <Text style={[styles.courseTitle, { color: theme.colors.textPrimary }]}>
                    {course.course_name}
                    <Tooltip
                      content="Click the course title to learn more about this course."
                      position="right"
                      size="small"
                      style={{ marginLeft: 4 }}
                    />
                  </Text>
                  
                  <View style={styles.metaContainer}>
                    <Text style={[styles.provider, { color: theme.colors.gradientEnd }]}>
                      {course.provider}
                    </Text>
                    <View style={styles.durationContainer}>
                      <Clock size={14} color={theme.colors.textSecondary} />
                      <Text style={[styles.duration, { color: theme.colors.textSecondary }]}>
                        {course.duration}
                      </Text>
                    </View>
                  </View>

                  <Text style={[styles.recommendation, { color: theme.colors.textSecondary }]}>
                    {course.reason}
                  </Text>

                  <GradientButton
                    title="Open Course"
                    onPress={() => handleOpenCourse(course.link)}
                    icon={<ExternalLink color="white" size={20} />}
                    style={[styles.button, styles.enhancedButton]}
                    gradientColors={['#10B981', '#059669']}
                  />
                </View>
              </GlassCard>
            </Animated.View>
          ))}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
}



const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 180,
  },
  floatingElement: {
    position: 'absolute',
    borderRadius: 100,
    opacity: 0.05,
  },
  element1: {
    width: 120,
    height: 120,
    top: 200,
    right: -30,
  },
  element2: {
    width: 80,
    height: 80,
    bottom: 300,
    left: -20,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 60,
    paddingBottom: 100,
  },
  header: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
  },
  coursesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    gap: 24,
  },
  cardWrapper: {
    marginBottom: 24,
  },
  card: {
    overflow: 'hidden',
    position: 'relative',
  },
  enhancedCard: {
    borderWidth: 1,
    elevation: 8,
  },
  cardGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 16,
  },
  thumbnail: {
    width: '100%',
    height: 200,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  matchBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    overflow: 'hidden',
  },
  enhancedBadge: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  badgeGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 16,
  },
  matchText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    zIndex: 1,
  },
  cardContent: {
    padding: 20,
    zIndex: 1,
  },
  courseTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 12,
  },
  metaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  provider: {
    fontSize: 14,
    fontWeight: '500',
  },
  durationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  duration: {
    fontSize: 14,
  },
  recommendation: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
  },
  button: {
    marginTop: 'auto',
  },
  enhancedButton: {
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  bottomSpacer: {
    height: 100,
  },
  upgradeContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyStateCard: {
    padding: 24,
    alignItems: 'center',
  },
  emptyStateIcon: {
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  emptyStateDescription: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  emptyStateButton: {
    width: '100%',
  },
});