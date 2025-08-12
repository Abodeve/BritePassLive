import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Trophy,
  BookOpen,
  Briefcase,
  Pencil,
  Sparkles,
  Code,
  Brain,
  Mail,
  Chrome as Home,
} from 'lucide-react-native';
import Animated, { 
  FadeInDown, 
  FadeInUp,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { router, useFocusEffect } from 'expo-router';
import { useThemeContext } from '../../context/ThemeContext';
import { useProfile } from '../../hooks/useProfile';
import { useLevel } from '../../context/LevelContext';
import { supabase } from '../../lib/supabase';
import GlassCard from '../../components/ui/GlassCard';
import GradientButton from '../../components/ui/GradientButton';
import ProfileHeader from '../../components/ui/ProfileHeader';
import DrawerMenu from '../../components/ui/DrawerMenu';
import degreeTypes from '../../data/degree-types.json';

// Make drawer state setter globally available
(global as any).setDrawerOpen = null;

const WORK_PREFERENCE_LABELS = {
  remote: 'Remote',
  hybrid: 'Hybrid',
  onsite: 'On-site',
};

function getParsedDomainName(domain: any): string {
  if (!domain) return '';
  try {
    const parsed = typeof domain === 'string' ? JSON.parse(domain) : domain;
    return parsed?.name || '';
  } catch {
    return typeof domain === 'string' ? domain : '';
  }
}

export default function DashboardScreen() {
  const { theme } = useThemeContext();
  const { profile, loading, isRefreshing, getProfile } = useProfile();
  const { level } = useLevel();
  const [isRefreshingLocal, setIsRefreshingLocal] = useState(false);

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

  const loadProfile = useCallback(async () => {
    try {
      setIsRefreshingLocal(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.id) {
        await getProfile(user.id, true);
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
    } finally {
      setIsRefreshingLocal(false);
    }
  }, [getProfile]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  useFocusEffect(
    useCallback(() => {
      if (profile?.id) {
        getProfile(profile.id, true); // Force Supabase refresh on screen focus
      }
    }, [profile?.id])
  );
  
  const handleEditProfile = () => {
    router.push('/edit-profile');
  };

  const getDegreeTypeLabel = (value: string) => {
    const degreeType = degreeTypes.types.find(t => t.value === value);
    return degreeType?.label || value;
  };

  const formatExperienceDuration = (startYear?: number, endYear?: number) => {
    if (!startYear) return 'Present';
    if (!endYear) return `${startYear} - Present`;
    return `${startYear} - ${endYear}`;
  };

  if (loading || !profile) {
    return (
      <View style={[styles.container, styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.gradientEnd} />
      </View>
    );
  }

  const domainName = getParsedDomainName(profile.domain);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Background Gradient */}
      <LinearGradient
        colors={theme.isDark 
          ? ['rgba(124, 58, 237, 0.1)', 'transparent']
          : ['rgba(124, 58, 237, 0.05)', 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 0.6 }}
        style={styles.backgroundGradient}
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
        { backgroundColor: theme.isDark ? '#7C3AED' : 'rgba(124, 58, 237, 0.2)' }
      ]} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ProfileHeader />

        <View style={styles.profileContent}>
          <Animated.View entering={FadeInUp.delay(100).duration(600)}>
            <GlassCard style={[styles.section, styles.enhancedCard]}>
              <LinearGradient
                colors={theme.isDark 
                  ? ['rgba(124, 58, 237, 0.1)', 'rgba(139, 92, 246, 0.05)']
                  : ['rgba(124, 58, 237, 0.05)', 'rgba(139, 92, 246, 0.02)']}
                style={styles.cardGradient}
              />
              <View style={styles.sectionHeader}>
                <Animated.View style={sparkleStyle}>
                  <Briefcase color={theme.colors.gradientEnd} size={20} />
                </Animated.View>
                <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Career</Text>
              </View>
              <View style={styles.careerInfo}>
                <Text style={[styles.careerText, { color: theme.colors.textSecondary }]}>Industry: {profile.industry}</Text>
                <Text style={[styles.careerText, { color: theme.colors.textSecondary }]}>Domain: {domainName}</Text>
                {profile.workPreference && (
                  <View style={styles.workPreferenceContainer}>
                    <Home size={16} color={theme.colors.textSecondary} />
                    <Text style={[styles.workPreferenceText, { color: theme.colors.textSecondary }]}>
                      {WORK_PREFERENCE_LABELS[profile.workPreference]} work
                    </Text>
                  </View>
                )}
              </View>
            </GlassCard>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(200).duration(600)}>
            <GlassCard style={[styles.section, styles.enhancedCard]}>
              <LinearGradient
                colors={theme.isDark 
                  ? ['rgba(34, 211, 238, 0.1)', 'rgba(22, 78, 99, 0.05)']
                  : ['rgba(34, 211, 238, 0.05)', 'rgba(22, 78, 99, 0.02)']}
                style={styles.cardGradient}
              />
              <View style={styles.skillsHeader}>
                <LinearGradient
                  colors={[theme.colors.gradientStart, theme.colors.gradientEnd]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[styles.skillsIconContainer, styles.enhancedIcon]}
                >
                  <Code color="white" size={24} />
                </LinearGradient>
                <Text style={[styles.skillsTitle, { color: theme.colors.textPrimary }]}>Hard Skills</Text>
              </View>
              <Text style={[styles.skillsList, { color: theme.colors.textSecondary }]}>
                {profile.skills
                  .filter((skill) => skill.type === 'hard')
                  .map((skill) => skill.skill)
                  .join(', ')}
              </Text>
            </GlassCard>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(300).duration(600)}>
            <GlassCard style={[styles.section, styles.enhancedCard]}>
              <LinearGradient
                colors={theme.isDark 
                  ? ['rgba(139, 92, 246, 0.1)', 'rgba(124, 58, 237, 0.05)']
                  : ['rgba(139, 92, 246, 0.05)', 'rgba(124, 58, 237, 0.02)']}
                style={styles.cardGradient}
              />
              <View style={styles.skillsHeader}>
                <LinearGradient
                  colors={[theme.colors.gradientStart, theme.colors.gradientEnd]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[styles.skillsIconContainer, styles.enhancedIcon]}
                >
                  <Brain color="white" size={24} />
                </LinearGradient>
                <Text style={[styles.skillsTitle, { color: theme.colors.textPrimary }]}>Soft Skills</Text>
              </View>
              <Text style={[styles.skillsList, { color: theme.colors.textSecondary }]}>
                {profile.skills
                  .filter((skill) => skill.type === 'soft')
                  .map((skill) => skill.skill)
                  .join(', ')}
              </Text>
            </GlassCard>
          </Animated.View>

          {profile.experiences.length > 0 && (
            <Animated.View entering={FadeInUp.delay(400).duration(600)}>
              <GlassCard style={[styles.section, styles.enhancedCard]}>
                <LinearGradient
                  colors={theme.isDark 
                    ? ['rgba(16, 185, 129, 0.1)', 'rgba(5, 150, 105, 0.05)']
                    : ['rgba(16, 185, 129, 0.05)', 'rgba(5, 150, 105, 0.02)']}
                  style={styles.cardGradient}
                />
                <View style={styles.sectionHeader}>
                  <Animated.View style={pulseStyle}>
                    <Briefcase color={theme.colors.gradientEnd} size={20} />
                  </Animated.View>
                  <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Experience</Text>
                </View>
                {profile.experiences.map((exp, index) => (
                  <Animated.View
                    key={`${exp.company}-${exp.title}-${index}`}
                    entering={FadeInUp.delay(500 + (index * 100)).duration(400)}
                    style={[
                      styles.experienceItem,
                      index < profile.experiences.length - 1 && [
                        styles.itemBorder,
                        { borderBottomColor: theme.colors.divider }
                      ],
                    ]}
                  >
                    <View style={[
                      styles.experienceIconContainer,
                      { backgroundColor: theme.isDark ? 'rgba(34, 211, 238, 0.2)' : 'rgba(34, 211, 238, 0.15)' }
                    ]}>
                      <Briefcase color={theme.colors.gradientEnd} size={18} />
                    </View>
                    <View style={styles.experienceContent}>
                      <Text style={[styles.experienceRole, { color: theme.colors.textPrimary }]}>{exp.title}</Text>
                      <Text style={[styles.experienceDetails, { color: theme.colors.textSecondary }]}>
                        {exp.company} • {formatExperienceDuration(exp.startYear, exp.endYear)}
                      </Text>
                      {exp.description && (
                        <Text style={[styles.experienceDescription, { color: theme.colors.textSecondary }]}>
                          {exp.description}
                        </Text>
                      )}
                    </View>
                  </Animated.View>
                ))}
              </GlassCard>
            </Animated.View>
          )}

          {(profile.degreeType || profile.fieldOfStudy) && (
            <Animated.View entering={FadeInUp.delay(500).duration(600)}>
              <GlassCard style={[styles.section, styles.enhancedCard]}>
                <LinearGradient
                  colors={theme.isDark 
                    ? ['rgba(245, 158, 11, 0.1)', 'rgba(217, 119, 6, 0.05)']
                    : ['rgba(245, 158, 11, 0.05)', 'rgba(217, 119, 6, 0.02)']}
                  style={styles.cardGradient}
                />
                <View style={styles.sectionHeader}>
                  <Animated.View style={sparkleStyle}>
                    <BookOpen color={theme.colors.gradientEnd} size={20} />
                  </Animated.View>
                  <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Education</Text>
                </View>
                <View style={styles.educationItem}>
                  <View style={[
                    styles.educationIconContainer,
                    { backgroundColor: theme.isDark ? 'rgba(245, 158, 11, 0.2)' : 'rgba(245, 158, 11, 0.15)' }
                  ]}>
                    <BookOpen color={theme.colors.gradientEnd} size={18} />
                  </View>
                  <View style={styles.educationContent}>
                    <Text style={[styles.educationDegree, { color: theme.colors.textPrimary }]}>
                      {getDegreeTypeLabel(profile.degreeType)} in {profile.fieldOfStudy}
                    </Text>
                    <Text style={[styles.educationDetails, { color: theme.colors.textSecondary }]}>
                      {profile.institution} • {profile.graduationYear}
                    </Text>
                  </View>
                </View>
              </GlassCard>
            </Animated.View>
          )}

          {profile.careerAspirations && (
            <Animated.View entering={FadeInUp.delay(600).duration(600)}>
              <GlassCard style={[styles.section, styles.enhancedCard]}>
                <LinearGradient
                  colors={theme.isDark 
                    ? ['rgba(236, 72, 153, 0.1)', 'rgba(219, 39, 119, 0.05)']
                    : ['rgba(236, 72, 153, 0.05)', 'rgba(219, 39, 119, 0.02)']}
                  style={styles.cardGradient}
                />
                <View style={styles.sectionHeader}>
                  <Animated.View style={pulseStyle}>
                    <Trophy color={theme.colors.gradientEnd} size={20} />
                  </Animated.View>
                  <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Career Aspirations</Text>
                </View>
                <Text style={[styles.aspirationsText, { color: theme.colors.textSecondary }]}>
                  {profile.careerAspirations}
                </Text>
              </GlassCard>
            </Animated.View>
          )}

          {Array.isArray(profile.personalityTraits) && profile.personalityTraits.length > 0 && (
            <Animated.View entering={FadeInUp.delay(700).duration(600)}>
              <GlassCard style={[styles.section, styles.enhancedCard]}>
                <LinearGradient
                  colors={theme.isDark 
                    ? ['rgba(168, 85, 247, 0.1)', 'rgba(147, 51, 234, 0.05)']
                    : ['rgba(168, 85, 247, 0.05)', 'rgba(147, 51, 234, 0.02)']}
                  style={styles.cardGradient}
                />
                <View style={styles.sectionHeader}>
                  <Animated.View style={sparkleStyle}>
                    <Brain color={theme.colors.gradientEnd} size={20} />
                  </Animated.View>
                  <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Personality Traits</Text>
                </View>
                <View style={styles.traitsContainer}>
                  {profile.personalityTraits.map((trait, index) => (
                    <Animated.View 
                      key={index} 
                      entering={FadeInUp.delay(800 + (index * 50)).duration(400)}
                      style={[
                        styles.traitChip, 
                        styles.enhancedTrait,
                        { 
                          borderColor: theme.isDark ? 'rgba(124, 58, 237, 0.2)' : 'rgba(124, 58, 237, 0.3)',
                          backgroundColor: theme.isDark ? 'rgba(124, 58, 237, 0.1)' : 'rgba(124, 58, 237, 0.08)'
                        }
                      ]}
                    >
                      <LinearGradient
                        colors={theme.isDark 
                          ? ['rgba(124, 58, 237, 0.2)', 'rgba(139, 92, 246, 0.1)']
                          : ['rgba(124, 58, 237, 0.1)', 'rgba(139, 92, 246, 0.05)']}
                        style={styles.traitGradient}
                      />
                      <Text style={[styles.traitText, { color: theme.colors.gradientEnd }]}>
                        {trait.charAt(0).toUpperCase() + trait.slice(1)}
                      </Text>
                    </Animated.View>
                  ))}
                </View>
              </GlassCard>
            </Animated.View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  backgroundGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 300,
  },
  floatingElement: {
    position: 'absolute',
    borderRadius: 100,
    opacity: 0.05,
  },
  element1: {
    width: 120,
    height: 120,
    top: 150,
    right: -30,
  },
  element2: {
    width: 80,
    height: 80,
    bottom: 300,
    left: -20,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  profileContent: {
    paddingHorizontal: 20,
    marginTop: -20,
  },
  section: {
    marginBottom: 16,
    position: 'relative',
    overflow: 'hidden',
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
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
    zIndex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  careerInfo: {
    marginTop: 8,
    zIndex: 1,
  },
  careerText: {
    fontSize: 14,
    marginBottom: 4,
  },
  workPreferenceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  workPreferenceText: {
    fontSize: 14,
  },
  skillsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    zIndex: 1,
  },
  skillsIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  enhancedIcon: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  skillsTitle: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: Platform.select({
      ios: 'Inter-Bold',
      android: 'Inter-Bold',
      default: 'Inter-Bold, sans-serif',
    }),
  },
  skillsList: {
    fontSize: 16,
    lineHeight: 24,
    zIndex: 1,
  },
  experienceItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    zIndex: 1,
  },
  experienceIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  experienceContent: {
    marginLeft: 0,
    flex: 1,
  },
  experienceRole: {
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 4,
  },
  experienceDetails: {
    fontSize: 13,
    marginBottom: 8,
  },
  experienceDescription: {
    fontSize: 13,
    lineHeight: 20,
  },
  educationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    zIndex: 1,
  },
  educationIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  educationContent: {
    marginLeft: 0,
    flex: 1,
  },
  educationDegree: {
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 4,
  },
  educationDetails: {
    fontSize: 13,
  },
  itemBorder: {
    borderBottomWidth: 1,
  },
  aspirationsText: {
    fontSize: 14,
    lineHeight: 22,
    zIndex: 1,
  },
  traitsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
    zIndex: 1,
  },
  traitChip: {
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  enhancedTrait: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  traitGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 16,
  },
  traitText: {
    fontSize: 14,
    fontWeight: '500',
    zIndex: 1,
  },
});