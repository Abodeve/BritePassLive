import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeInDown,
  FadeInUp,
  FadeIn,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { Brain, Code, TriangleAlert as AlertTriangle, Zap, ArrowRight } from 'lucide-react-native';
import { router } from 'expo-router';

import { useThemeContext } from '@/context/ThemeContext';
import { useProfile } from '@/hooks/useProfile';
import { useLevel } from '@/context/LevelContext';
import { useSyncedPremiumInsights } from '@/hooks/useSyncedPremiumInsights';
import GlassCard from '@/components/ui/GlassCard';
import BackButton from '@/components/ui/BackButton';
import GradientButton from '@/components/ui/GradientButton';
import CircularProgress from '@/components/ui/CircularProgress';
import UpgradePrompt from '@/components/ui/UpgradePrompt';
import Tooltip from '@/components/ui/Tooltip';
import { supabase } from '@/lib/supabase';

export default function SkillsScreen() {
  const { theme } = useThemeContext();
  const { profile } = useProfile();
  const { level } = useLevel();
  const [userId, setUserId] = useState<string | null>(null);
  const { premiumInsights, loading: insightsLoading, refreshInsights } = useSyncedPremiumInsights(userId);
  const [isPremium, setIsPremium] = useState(false);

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
    // Check if user has premium access
    setIsPremium(level === 'premium' || level === 'pro');
    
    // Get current user ID
    const fetchUserId = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
      }
    };
    
    fetchUserId();
  }, [level]);

  const handleRunPremiumAnalysis = () => {
    router.push('/(tabs)/value');
  };

  if (!profile) {
    return (
      <View style={[styles.container, styles.center, { backgroundColor: theme.colors.background }]}>
        <Text style={[styles.loadingText, { color: theme.colors.textPrimary }]}>Loading profile data...</Text>
      </View>
    );
  }

  // If user doesn't have premium access, show upgrade prompt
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
            title="Unlock Skill Analysis"
            description="Upgrade to Premium to access detailed skill gap analysis and personalized development recommendations."
          />
        </View>
      </View>
    );
  }

  // If loading insights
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

  // If no premium insights yet, show empty state
  if (!premiumInsights?.skills_gap_analysis) {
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
          <GlassCard style={[styles.emptyStateCard, styles.enhancedCard]}>
            <LinearGradient
              colors={theme.isDark 
                ? ['rgba(34, 211, 238, 0.1)', 'rgba(124, 58, 237, 0.05)']
                : ['rgba(34, 211, 238, 0.05)', 'rgba(124, 58, 237, 0.02)']}
              style={styles.cardGradient}
            />
            <Animated.View style={sparkleStyle}>
              <Zap color={theme.colors.gradientEnd} size={48} style={styles.emptyStateIcon} />
            </Animated.View>
            <Text style={[styles.emptyStateTitle, { color: theme.colors.textPrimary }]}>No Skill Insights Yet</Text>
            <Text style={[styles.emptyStateDescription, { color: theme.colors.textSecondary }]}>
              Run your Premium Analysis to see a detailed breakdown of your skills and identify gaps for your career growth.
            </Text>
            <GradientButton
              title="Run Premium Analysis"
              onPress={handleRunPremiumAnalysis}
              style={[styles.emptyStateButton, styles.enhancedButton]}
              gradientColors={['#22D3EE', '#7C3AED']}
            />
          </GlassCard>
        </View>
      </View>
    );
  }

  const hardSkills = Array.isArray(profile.skills)
  ? profile.skills.filter(s => s.type === 'hard').map(s => s.skill)
  : [];

const softSkills = Array.isArray(profile.skills)
  ? profile.skills.filter(s => s.type === 'soft').map(s => s.skill)
  : [];
  
  const missingSkills = premiumInsights.skills_gap_analysis.missing_skills || [];
  
  // Calculate skill strength percentages
  const hardSkillsStrength = Math.min(100, (hardSkills.length / 10) * 100);
  const softSkillsStrength = Math.min(100, (softSkills.length / 8) * 100);
  const gapSeverity = Math.min(100, 100 - ((missingSkills?.length || 0) / 10) * 100);
  
  // Overall profile strength based on skills
  const overallStrength = Math.round((hardSkillsStrength + softSkillsStrength + gapSeverity) / 3);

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
        { backgroundColor: theme.isDark ? '#7C3AED' : 'rgba(124, 58, 237, 0.2)' }
      ]} />

      <BackButton />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          entering={FadeInDown.delay(100).duration(600)}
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
            Skill Map & Gaps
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
            Analyze your skills and identify growth areas
          </Text>
        </Animated.View>

        {/* Skill Analysis Summary */}
        <Animated.View
          entering={FadeInDown.delay(150).duration(600)}
          style={styles.summarySection}
        >
          <GlassCard style={styles.enhancedCard}>
            <LinearGradient
              colors={theme.isDark 
                ? ['rgba(34, 211, 238, 0.1)', 'rgba(124, 58, 237, 0.05)']
                : ['rgba(34, 211, 238, 0.05)', 'rgba(124, 58, 237, 0.02)']}
              style={styles.cardGradient}
            />
            <Text style={[styles.summaryTitle, { color: theme.colors.textPrimary }]}>
              Skill Analysis Summary
              <Tooltip
                content="This summary evaluates your current skills against industry requirements."
                position="right"
                style={{ marginLeft: 8 }}
              />
            </Text>
            <Text style={[styles.summaryText, { color: theme.colors.textSecondary }]}>
              {profile.firstName}, your skill profile shows {overallStrength < 50 ? 'significant room for growth' : 
              overallStrength < 75 ? 'a solid foundation with some areas to develop' : 
              'excellent overall development'}. The radar chart below shows your strengths and areas for improvement.
            </Text>
          </GlassCard>
        </Animated.View>

        {/* Skill Strength Overview */}
        <Animated.View
          entering={FadeInDown.delay(200).duration(600)}
          style={styles.strengthSection}
        >
          <GlassCard style={styles.enhancedCard}>
            <LinearGradient
              colors={theme.isDark 
                ? ['rgba(139, 92, 246, 0.1)', 'rgba(124, 58, 237, 0.05)']
                : ['rgba(139, 92, 246, 0.05)', 'rgba(124, 58, 237, 0.02)']}
              style={styles.cardGradient}
            />
            
            <View style={styles.strengthHeader}>
              <View>
                <Text style={[styles.strengthTitle, { color: theme.colors.textPrimary }]}>
                  Skill Profile Strength
                  <Tooltip
                    content="Your overall skill profile strength based on hard skills, soft skills, and skill gaps."
                    position="right"
                    style={{ marginLeft: 8 }}
                  />
                </Text>
                <Text style={[styles.strengthSubtitle, { color: theme.colors.textSecondary }]}>Based on your current skills and gaps</Text>
              </View>
              <Animated.View style={pulseStyle}>
                <View style={styles.progressContainer}>
                  <CircularProgress 
                    progress={overallStrength} 
                    size={80} 
                    strokeWidth={8} 
                    gradientColors={['#22D3EE', '#7C3AED']}
                  />
                </View>
              </Animated.View>
            </View>

            <View style={styles.strengthBars}>
              <Animated.View 
                entering={FadeInUp.delay(300).duration(400)}
                style={styles.strengthBar}
              >
                <View style={styles.strengthLabelContainer}>
                  <Code color={theme.colors.gradientEnd} size={16} />
                  <Text style={[styles.strengthLabel, { color: theme.colors.textPrimary }]}>Hard Skills</Text>
                  <Tooltip
                    content="Technical skills specific to your domain."
                    position="right"
                    size="small"
                    style={{ marginLeft: 4 }}
                  />
                </View>
                <View style={styles.progressBarContainer}>
                  <View style={[styles.progressBarBg, { backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)' }]}>
                    <Animated.View 
                      entering={FadeInUp.delay(350).duration(600)}
                      style={[
                        styles.progressBarFill, 
                        { width: `${hardSkillsStrength}%`, backgroundColor: '#22D3EE' }
                      ]} 
                    />
                  </View>
                  <Text style={[styles.progressText, { color: theme.colors.textSecondary }]}>{Math.round(hardSkillsStrength)}%</Text>
                </View>
              </Animated.View>

              <Animated.View 
                entering={FadeInUp.delay(400).duration(400)}
                style={styles.strengthBar}
              >
                <View style={styles.strengthLabelContainer}>
                  <Brain color={theme.colors.gradientEnd} size={16} />
                  <Text style={[styles.strengthLabel, { color: theme.colors.textPrimary }]}>Soft Skills</Text>
                  <Tooltip
                    content="Interpersonal and behavioral skills that enhance your effectiveness."
                    position="right"
                    size="small"
                    style={{ marginLeft: 4 }}
                  />
                </View>
                <View style={styles.progressBarContainer}>
                  <View style={[styles.progressBarBg, { backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)' }]}>
                    <Animated.View 
                      entering={FadeInUp.delay(450).duration(600)}
                      style={[
                        styles.progressBarFill, 
                        { width: `${softSkillsStrength}%`, backgroundColor: '#8B5CF6' }
                      ]} 
                    />
                  </View>
                  <Text style={[styles.progressText, { color: theme.colors.textSecondary }]}>{Math.round(softSkillsStrength)}%</Text>
                </View>
              </Animated.View>

              <Animated.View 
                entering={FadeInUp.delay(500).duration(400)}
                style={styles.strengthBar}
              >
                <View style={styles.strengthLabelContainer}>
                  <AlertTriangle color="#F59E0B" size={16} />
                  <Text style={[styles.strengthLabel, { color: theme.colors.textPrimary }]}>Gap Severity</Text>
                  <Tooltip
                    content="Lower gap severity means fewer critical skills missing from your profile."
                    position="right"
                    size="small"
                    style={{ marginLeft: 4 }}
                  />
                </View>
                <View style={styles.progressBarContainer}>
                  <View style={[styles.progressBarBg, { backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)' }]}>
                    <Animated.View 
                      entering={FadeInUp.delay(550).duration(600)}
                      style={[
                        styles.progressBarFill, 
                        { 
                          width: `${gapSeverity}%`, 
                          backgroundColor: gapSeverity > 70 ? '#10B981' : gapSeverity > 40 ? '#F59E0B' : '#EF4444' 
                        }
                      ]} 
                    />
                  </View>
                  <Text style={[styles.progressText, { color: theme.colors.textSecondary }]}>{Math.round(gapSeverity)}%</Text>
                </View>
              </Animated.View>
            </View>
          </GlassCard>
        </Animated.View>

        {/* Hard Skills */}
        <Animated.View
          entering={FadeInUp.delay(300).duration(600)}
          style={styles.skillsSection}
        >
          <GlassCard style={styles.enhancedCard}>
            <LinearGradient
              colors={theme.isDark 
                ? ['rgba(34, 211, 238, 0.1)', 'rgba(22, 78, 99, 0.05)']
                : ['rgba(34, 211, 238, 0.05)', 'rgba(22, 78, 99, 0.02)']}
              style={styles.cardGradient}
            />
            
            <View style={styles.sectionHeader}>
              <Animated.View style={sparkleStyle}>
                <Code color={theme.colors.gradientEnd} size={24} />
              </Animated.View>
              <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
                Hard Skills
                <Tooltip
                  content="Technical skills specific to your domain that you've added to your profile."
                  position="right"
                  style={{ marginLeft: 8 }}
                />
              </Text>
            </View>
            <View style={styles.skillsGrid}>
              {hardSkills.map((skill, index) => (
                <Animated.View
                  key={`hard-${index}`}
                  entering={FadeIn.delay(400 + (index * 50)).duration(400)}
                  style={[
                    styles.skillChip, 
                    styles.enhancedSkill,
                    { 
                      borderColor: theme.isDark ? 'rgba(34, 211, 238, 0.2)' : 'rgba(34, 211, 238, 0.3)',
                      backgroundColor: theme.isDark ? 'rgba(34, 211, 238, 0.1)' : 'rgba(34, 211, 238, 0.08)'
                    }
                  ]}
                >
                  <LinearGradient
                    colors={theme.isDark 
                      ? ['rgba(34, 211, 238, 0.2)', 'rgba(22, 78, 99, 0.1)']
                      : ['rgba(34, 211, 238, 0.1)', 'rgba(22, 78, 99, 0.05)']}
                    style={styles.skillGradient}
                  />
                  <Text style={[styles.skillText, { color: theme.isDark ? '#22D3EE' : '#0891B2' }]}>{skill}</Text>
                </Animated.View>
              ))}
            </View>
          </GlassCard>
        </Animated.View>

        {/* Soft Skills */}
        <Animated.View
          entering={FadeInUp.delay(400).duration(600)}
          style={styles.skillsSection}
        >
          <GlassCard style={styles.enhancedCard}>
            <LinearGradient
              colors={theme.isDark 
                ? ['rgba(139, 92, 246, 0.1)', 'rgba(124, 58, 237, 0.05)']
                : ['rgba(139, 92, 246, 0.05)', 'rgba(124, 58, 237, 0.02)']}
              style={styles.cardGradient}
            />
            
            <View style={styles.sectionHeader}>
              <Animated.View style={pulseStyle}>
                <Brain color={theme.colors.gradientEnd} size={24} />
              </Animated.View>
              <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
                Soft Skills
                <Tooltip
                  content="Interpersonal and behavioral skills that enhance your workplace effectiveness."
                  position="right"
                  style={{ marginLeft: 8 }}
                />
              </Text>
            </View>
            <View style={styles.skillsGrid}>
              {softSkills.map((skill, index) => (
                <Animated.View
                  key={`soft-${index}`}
                  entering={FadeIn.delay(500 + (index * 50)).duration(400)}
                  style={[
                    styles.skillChip, 
                    styles.softSkillChip, 
                    styles.enhancedSkill,
                    { 
                      borderColor: theme.isDark ? 'rgba(139, 92, 246, 0.2)' : 'rgba(139, 92, 246, 0.3)',
                      backgroundColor: theme.isDark ? 'rgba(139, 92, 246, 0.1)' : 'rgba(139, 92, 246, 0.08)'
                    }
                  ]}
                >
                  <LinearGradient
                    colors={theme.isDark 
                      ? ['rgba(139, 92, 246, 0.2)', 'rgba(124, 58, 237, 0.1)']
                      : ['rgba(139, 92, 246, 0.1)', 'rgba(124, 58, 237, 0.05)']}
                    style={styles.skillGradient}
                  />
                  <Text style={[styles.skillText, { color: theme.isDark ? '#8B5CF6' : '#7C3AED' }]}>{skill}</Text>
                </Animated.View>
              ))}
            </View>
          </GlassCard>
        </Animated.View>

        {/* Skill Gaps */}
        <Animated.View
          entering={FadeInUp.delay(500).duration(600)}
          style={styles.skillsSection}
        >
          <GlassCard style={styles.enhancedCard}>
            <LinearGradient
              colors={theme.isDark 
                ? ['rgba(245, 158, 11, 0.1)', 'rgba(217, 119, 6, 0.05)']
                : ['rgba(245, 158, 11, 0.05)', 'rgba(217, 119, 6, 0.02)']}
              style={styles.cardGradient}
            />
            
            <View style={styles.sectionHeader}>
              <Animated.View style={sparkleStyle}>
                <AlertTriangle color="#F59E0B" size={24} />
              </Animated.View>
              <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
                Skill Gaps
                <Tooltip
                  content="Skills you should develop to enhance your career opportunities."
                  position="right"
                  style={{ marginLeft: 8 }}
                />
              </Text>
            </View>
            <View style={styles.skillsGrid}>
              {missingSkills.map((skill, index) => (
                <Animated.View
                  key={`gap-${index}`}
                  entering={FadeIn.delay(600 + (index * 50)).duration(400)}
                  style={[
                    styles.skillChip, 
                    styles.gapSkillChip, 
                    styles.enhancedSkill,
                    { 
                      borderColor: theme.isDark ? 'rgba(245, 158, 11, 0.2)' : 'rgba(245, 158, 11, 0.3)',
                      backgroundColor: theme.isDark ? 'rgba(245, 158, 11, 0.1)' : 'rgba(245, 158, 11, 0.08)'
                    }
                  ]}
                >
                  <LinearGradient
                    colors={theme.isDark 
                      ? ['rgba(245, 158, 11, 0.2)', 'rgba(217, 119, 6, 0.1)']
                      : ['rgba(245, 158, 11, 0.1)', 'rgba(217, 119, 6, 0.05)']}
                    style={styles.skillGradient}
                  />
                  <Text style={[styles.skillText, styles.gapSkillText, { color: theme.isDark ? '#F59E0B' : '#D97706' }]}>{skill}</Text>
                </Animated.View>
              ))}
            </View>

            <View style={[
              styles.gapAnalysis, 
              styles.enhancedInsight,
              { 
                borderColor: theme.isDark ? 'rgba(245, 158, 11, 0.2)' : 'rgba(245, 158, 11, 0.3)',
                backgroundColor: theme.isDark ? 'rgba(245, 158, 11, 0.1)' : 'rgba(245, 158, 11, 0.05)'
              }
            ]}>
              <LinearGradient
                colors={theme.isDark 
                  ? ['rgba(245, 158, 11, 0.1)', 'rgba(217, 119, 6, 0.05)']
                  : ['rgba(245, 158, 11, 0.05)', 'rgba(217, 119, 6, 0.02)']}
                style={styles.insightGradient}
              />
              <Text style={[styles.gapAnalysisText, { color: theme.colors.textSecondary }]}>
                {premiumInsights.skills_gap_analysis.why}
              </Text>
              <Tooltip
                content="This analysis is based on current industry trends and job requirements."
                position="bottom"
                style={{ position: 'absolute', right: 10, top: 10 }}
              />
            </View>

            <GradientButton
              title="Explore Courses to Fill Gaps"
              onPress={() => router.push('/(tabs)/courses')}
              icon={<ArrowRight color="white" size={20} />}
              style={[styles.button, styles.enhancedButton]}
              gradientColors={['#F59E0B', '#D97706']}
            />
          </GlassCard>
        </Animated.View>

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
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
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
    width: 100,
    height: 100,
    top: 200,
    right: -20,
  },
  element2: {
    width: 80,
    height: 80,
    bottom: 400,
    left: -15,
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
  summarySection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  enhancedCard: {
    borderWidth: 1,
    elevation: 8,
    position: 'relative',
    overflow: 'hidden',
  },
  cardGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 16,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    zIndex: 1,
  },
  summaryText: {
    fontSize: 15,
    lineHeight: 22,
    zIndex: 1,
  },
  strengthSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  strengthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    zIndex: 1,
  },
  strengthTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  strengthSubtitle: {
    fontSize: 14,
  },
  progressContainer: {
    width: 80,
    height: 80,
  },
  strengthBars: {
    gap: 16,
    zIndex: 1,
  },
  strengthBar: {
    marginBottom: 12,
  },
  strengthLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  strengthLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressBarBg: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    width: 40,
    textAlign: 'right',
  },
  skillsSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
    zIndex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  skillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    zIndex: 1,
  },
  skillChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  enhancedSkill: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  skillGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 16,
  },
  softSkillChip: {},
  gapSkillChip: {},
  skillText: {
    fontSize: 14,
    fontWeight: '500',
    zIndex: 1,
  },
  gapSkillText: {},
  gapAnalysis: {
    padding: 16,
    borderRadius: 12,
    marginTop: 20,
    marginBottom: 20,
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
  },
  enhancedInsight: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  insightGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 12,
  },
  gapAnalysisText: {
    fontSize: 14,
    lineHeight: 22,
    zIndex: 1,
  },
  button: {
    marginTop: 8,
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
    zIndex: 1,
  },
  emptyStateDescription: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
    zIndex: 1,
  },
  emptyStateButton: {
    width: '100%',
    zIndex: 1,
  },
});