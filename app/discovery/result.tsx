import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  Dimensions,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import Animated, {
  FadeInDown,
  FadeInUp,
  FadeIn,
  useAnimatedStyle,
  withSpring,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { 
  RotateCcw, 
  ArrowRight, 
  Star, 
  Briefcase, 
  TrendingUp, 
  Users, 
  Target, 
  Sparkles,
  Award,
  ChevronRight,
  Lightbulb,
  Zap
} from 'lucide-react-native';

import { useThemeContext } from '../../context/ThemeContext';
import { useDiscoveryContext } from '../../context/DiscoveryContext';
import { ArchetypeMatch } from '../../lib/tagMatcher';
import GlassCard from '../../components/ui/GlassCard';
import GradientButton from '../../components/ui/GradientButton';
import BackButton from '../../components/ui/BackButton';

const { width } = Dimensions.get('window');

export default function DiscoveryResultScreen() {
  const { theme } = useThemeContext();
  const { discoveryData, generateArchetype, resetDiscovery } = useDiscoveryContext();
  const [archetype, setArchetype] = useState<ArchetypeMatch | null>(null);
  
  // Animation values
  const sparkleScale = useSharedValue(1);
  const pulseScale = useSharedValue(1);
  const progressValue = useSharedValue(0);

  useEffect(() => {
    // Log discovery data for debugging
    console.log('🎯 Discovery Result Screen - Full Discovery Data:', discoveryData);
    
    // Combine all selected tags for debugging
    const allSelectedTags = [
      ...discoveryData.personalityTraits,
      ...discoveryData.motivators,
      ...discoveryData.energyStyle,
      ...discoveryData.desiredImpact,
      ...discoveryData.interestAreas,
    ];
    
    console.log('🏷️ All selected tags for matching:', allSelectedTags);
    console.log('📊 Tag counts by category:', {
      personalityTraits: discoveryData.personalityTraits.length,
      motivators: discoveryData.motivators.length,
      energyStyle: discoveryData.energyStyle.length,
      desiredImpact: discoveryData.desiredImpact.length,
      interestAreas: discoveryData.interestAreas.length,
      total: allSelectedTags.length
    });

    // Generate archetype with detailed logging
    const result = generateArchetype();
    setArchetype(result);
    
    console.log('✨ Generated Archetype Result:', {
      id: result.id,
      title: result.title,
      matchScore: result.matchScore,
      matchedTags: result.matchedTags,
      totalUserTags: allSelectedTags.length
    });

    // Start animations
    sparkleScale.value = withRepeat(
      withTiming(1.2, { duration: 2000 }),
      -1,
      true
    );
    
    pulseScale.value = withRepeat(
      withTiming(1.05, { duration: 3000 }),
      -1,
      true
    );

    // Animate progress bar
    progressValue.value = withSpring(result?.matchScore || 0, {
      damping: 15,
      stiffness: 100,
    });
  }, [discoveryData]);

  const sparkleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: sparkleScale.value }],
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progressValue.value * 100}%`,
  }));

  const handleRestart = async () => {
    console.log('🔄 Restarting discovery...');
    await resetDiscovery();
    router.replace('/discovery');
  };

  const handleExploreCareer = () => {
    console.log('🚀 Starting career journey...');
    router.push('/onboarding/personal-info');
  };

  const handleLearnMore = () => {
    console.log('📖 Learning more about archetype...');
    router.push('/learn-more');
  };

  if (!archetype) {
    return (
      <View style={[styles.container, styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <Animated.View entering={FadeIn.duration(600)} style={styles.loadingContent}>
          <Animated.View style={[styles.loadingIcon, sparkleStyle]}>
            <Sparkles color={theme.colors.gradientEnd} size={48} />
          </Animated.View>
          <Text style={[styles.loadingText, { color: theme.colors.textPrimary }]}>
            Analyzing your unique profile...
          </Text>
          <Text style={[styles.loadingSubtext, { color: theme.colors.textSecondary }]}>
            Discovering your career archetype
          </Text>
        </Animated.View>
      </View>
    );
  }

  const allSelectedTags = [
    ...discoveryData.personalityTraits,
    ...discoveryData.motivators,
    ...discoveryData.energyStyle,
    ...discoveryData.desiredImpact,
    ...discoveryData.interestAreas,
  ];

  const matchPercentage = Math.round(archetype.matchScore * 100);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Animated Background */}
      <LinearGradient
        colors={theme.isDark 
          ? ['#191970', '#8A2BE2', '#000000']
          : ['#E6E9FF', '#D4BFFF', '#F8F9FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      
      {/* Floating Orbs */}
      <Animated.View style={[
        styles.floatingOrb, 
        styles.orb1, 
        pulseStyle, 
        { backgroundColor: theme.isDark ? '#22D3EE' : 'rgba(34, 211, 238, 0.2)' }
      ]} />
      <Animated.View style={[
        styles.floatingOrb, 
        styles.orb2, 
        sparkleStyle, 
        { backgroundColor: theme.isDark ? '#7C3AED' : 'rgba(124, 58, 237, 0.2)' }
      ]} />

      <BackButton />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        <Animated.View 
          entering={FadeInDown.delay(100).duration(800)}
          style={styles.heroSection}
        >
          <Animated.View style={[styles.archetypeIconContainer, pulseStyle]}>
            <LinearGradient
              colors={[theme.colors.gradientStart, theme.colors.gradientEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.archetypeIconBackground}
            >
              <Text style={styles.archetypeIcon}>{archetype.icon}</Text>
              <Animated.View style={[styles.sparkleOverlay, sparkleStyle]}>
                <Sparkles color="rgba(255,255,255,0.3)" size={24} />
              </Animated.View>
            </LinearGradient>
          </Animated.View>
          
          <Text style={[styles.congratsText, { color: theme.colors.gradientEnd }]}>Congratulations!</Text>
          <Text style={[styles.archetypeTitle, { color: theme.colors.textPrimary }]}>{archetype.title}</Text>
          <Text style={[styles.archetypeDescription, { color: theme.colors.textSecondary }]}>
            {archetype.description}
          </Text>
        </Animated.View>

        {/* Match Score Card */}
        <Animated.View 
          entering={FadeInDown.delay(200).duration(800)}
          style={styles.matchScoreCard}
        >
          <GlassCard style={styles.matchScoreContainer}>
            <View style={styles.matchScoreHeader}>
              <Award color="#F59E0B" size={28} />
              <Text style={[styles.matchScoreTitle, { color: '#F59E0B' }]}>Personality Match</Text>
            </View>
            
            <View style={styles.progressContainer}>
              <View style={[styles.progressBar, { backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)' }]}>
                <Animated.View 
                  entering={FadeInUp.delay(350).duration(600)}
                  style={[styles.progressFill, progressStyle, { backgroundColor: '#F59E0B' }]} 
                />
              </View>
              <Text style={[styles.matchPercentage, { color: '#F59E0B' }]}>{matchPercentage}%</Text>
            </View>
            
            <Text style={[styles.matchScoreDescription, { color: theme.colors.textSecondary }]}>
              You align strongly with the {archetype.title} archetype, sharing {archetype.matchedTags?.length || 0} key traits that define this career personality.
            </Text>
          </GlassCard>
        </Animated.View>

        {/* Key Insights Grid */}
        <Animated.View 
          entering={FadeInUp.delay(300).duration(800)}
          style={styles.insightsGrid}
        >
          <View style={styles.insightRow}>
            <GlassCard style={styles.insightCard}>
              <View style={styles.insightIconContainer}>
                <LinearGradient
                  colors={['#22D3EE', '#7C3AED']}
                  style={styles.insightIconBg}
                >
                  <Zap color="white" size={20} />
                </LinearGradient>
              </View>
              <Text style={[styles.insightTitle, { color: theme.colors.textSecondary }]}>Core Strengths</Text>
              <Text style={[styles.insightValue, { color: theme.colors.textPrimary }]}>{archetype.strengths.length}</Text>
              <Text style={[styles.insightSubtext, { color: theme.colors.textMuted }]}>Key abilities</Text>
            </GlassCard>

            <GlassCard style={styles.insightCard}>
              <View style={styles.insightIconContainer}>
                <LinearGradient
                  colors={['#10B981', '#059669']}
                  style={styles.insightIconBg}
                >
                  <Briefcase color="white" size={20} />
                </LinearGradient>
              </View>
              <Text style={[styles.insightTitle, { color: theme.colors.textSecondary }]}>Career Paths</Text>
              <Text style={[styles.insightValue, { color: theme.colors.textPrimary }]}>{archetype.careerPaths.length}</Text>
              <Text style={[styles.insightSubtext, { color: theme.colors.textMuted }]}>Recommended roles</Text>
            </GlassCard>
          </View>

          <View style={styles.insightRow}>
            <GlassCard style={styles.insightCard}>
              <View style={styles.insightIconContainer}>
                <LinearGradient
                  colors={['#F59E0B', '#D97706']}
                  style={styles.insightIconBg}
                >
                  <Target color="white" size={20} />
                </LinearGradient>
              </View>
              <Text style={[styles.insightTitle, { color: theme.colors.textSecondary }]}>Trait Match</Text>
              <Text style={[styles.insightValue, { color: theme.colors.textPrimary }]}>{archetype.matchedTags?.length || 0}</Text>
              <Text style={[styles.insightSubtext, { color: theme.colors.textMuted }]}>Shared qualities</Text>
            </GlassCard>

            <GlassCard style={styles.insightCard}>
              <View style={styles.insightIconContainer}>
                <LinearGradient
                  colors={['#EF4444', '#DC2626']}
                  style={styles.insightIconBg}
                >
                  <TrendingUp color="white" size={20} />
                </LinearGradient>
              </View>
              <Text style={[styles.insightTitle, { color: theme.colors.textSecondary }]}>Growth Areas</Text>
              <Text style={[styles.insightValue, { color: theme.colors.textPrimary }]}>∞</Text>
              <Text style={[styles.insightSubtext, { color: theme.colors.textMuted }]}>Potential unlocked</Text>
            </GlassCard>
          </View>
        </Animated.View>

        {/* Strengths Section */}
        <Animated.View 
          entering={FadeInUp.delay(400).duration(800)}
          style={styles.section}
        >
          <GlassCard style={styles.strengthsCard}>
            <View style={styles.sectionHeader}>
              <Lightbulb color={theme.colors.gradientEnd} size={24} />
              <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Your Superpowers</Text>
            </View>
            <Text style={[styles.sectionSubtitle, { color: theme.colors.textSecondary }]}>
              These are the natural talents that make you exceptional:
            </Text>
            
            <View style={styles.strengthsGrid}>
              {archetype.strengths.map((strength, index) => (
                <Animated.View
                  key={strength}
                  entering={FadeIn.delay(500 + (index * 100)).duration(600)}
                  style={styles.strengthItem}
                >
                  <LinearGradient
                    colors={theme.isDark 
                      ? ['rgba(34, 211, 238, 0.1)', 'rgba(124, 58, 237, 0.1)']
                      : ['rgba(34, 211, 238, 0.05)', 'rgba(124, 58, 237, 0.05)']}
                    style={styles.strengthBackground}
                  >
                    <View style={styles.strengthContent}>
                      <View style={[styles.strengthIcon, { backgroundColor: theme.isDark ? 'rgba(34, 211, 238, 0.2)' : 'rgba(34, 211, 238, 0.15)' }]}>
                        <Star color={theme.colors.gradientEnd} size={16} />
                      </View>
                      <Text style={[styles.strengthText, { color: theme.colors.textPrimary }]}>{strength}</Text>
                    </View>
                  </LinearGradient>
                </Animated.View>
              ))}
            </View>
          </GlassCard>
        </Animated.View>

        {/* Career Paths Section */}
        <Animated.View 
          entering={FadeInUp.delay(500).duration(800)}
          style={styles.section}
        >
          <GlassCard style={styles.careerCard}>
            <View style={styles.sectionHeader}>
              <Briefcase color={theme.colors.gradientEnd} size={24} />
              <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Perfect Career Matches</Text>
            </View>
            <Text style={[styles.sectionSubtitle, { color: theme.colors.textSecondary }]}>
              These roles align perfectly with your archetype:
            </Text>
            
            <View style={styles.careerPathsList}>
              {archetype.careerPaths.map((path, index) => (
                <Animated.View
                  key={path}
                  entering={FadeIn.delay(600 + (index * 100)).duration(600)}
                  style={styles.careerPathItem}
                >
                  <LinearGradient
                    colors={theme.isDark 
                      ? ['rgba(16, 185, 129, 0.1)', 'rgba(5, 150, 105, 0.1)']
                      : ['rgba(16, 185, 129, 0.05)', 'rgba(5, 150, 105, 0.05)']}
                    style={styles.careerPathBackground}
                  >
                    <View style={styles.careerPathContent}>
                      <Text style={[styles.careerPathText, { color: theme.colors.textPrimary }]}>{path}</Text>
                      <ChevronRight color={theme.isDark ? '#10B981' : '#059669'} size={16} />
                    </View>
                  </LinearGradient>
                </Animated.View>
              ))}
            </View>
          </GlassCard>
        </Animated.View>

        {/* Call to Action Section */}
        <Animated.View 
          entering={FadeInUp.delay(600).duration(800)}
          style={styles.ctaSection}
        >
          <GlassCard style={styles.ctaCard}>
            <View style={styles.ctaContent}>
              <Image
                source={{ uri: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg' }}
                style={styles.ctaImage}
              />
              <View style={styles.ctaTextContent}>
                <Text style={[styles.ctaTitle, { color: theme.colors.textPrimary }]}>Ready to Unlock Your Potential?</Text>
                <Text style={[styles.ctaDescription, { color: theme.colors.textSecondary }]}>
                  Join thousands who've discovered their true career path with BritePass. 
                  Get personalised insights, skill recommendations, and career guidance tailored to your unique archetype.
                </Text>
                
                <View style={styles.ctaFeatures}>
                  <View style={styles.ctaFeature}>
                    <Users color={theme.colors.gradientEnd} size={16} />
                    <Text style={[styles.ctaFeatureText, { color: theme.colors.textSecondary }]}>Personalized career roadmap</Text>
                  </View>
                  <View style={styles.ctaFeature}>
                    <TrendingUp color={theme.colors.gradientEnd} size={16} />
                    <Text style={[styles.ctaFeatureText, { color: theme.colors.textSecondary }]}>Market value insights</Text>
                  </View>
                  <View style={styles.ctaFeature}>
                    <Target color={theme.colors.gradientEnd} size={16} />
                    <Text style={[styles.ctaFeatureText, { color: theme.colors.textSecondary }]}>Skill gap analysis</Text>
                  </View>
                </View>
              </View>
            </View>
          </GlassCard>
        </Animated.View>

        {/* Action Buttons */}
        <Animated.View 
          entering={FadeInUp.delay(700).duration(800)}
          style={styles.actionsContainer}
        >
          <GradientButton
            title="Start Your Journey"
            onPress={handleExploreCareer}
            icon={<ArrowRight color="white" size={20} />}
            style={styles.primaryButton}
            gradientColors={['#22D3EE', '#7C3AED']}
          />
          
          <View style={styles.secondaryActions}>
            <GradientButton
              title="Learn More About Your Type"
              onPress={handleLearnMore}
              icon={<Lightbulb color="white" size={18} />}
              style={styles.secondaryButton}
              gradientColors={theme.isDark 
                ? ['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.2)']
                : ['rgba(0, 0, 0, 0.05)', 'rgba(0, 0, 0, 0.1)']}
            />
            
            <GradientButton
              title="Retake Discovery"
              onPress={handleRestart}
              icon={<RotateCcw color="white" size={18} />}
              style={styles.tertiaryButton}
              gradientColors={theme.isDark 
                ? ['rgba(255, 255, 255, 0.05)', 'rgba(255, 255, 255, 0.1)']
                : ['rgba(0, 0, 0, 0.03)', 'rgba(0, 0, 0, 0.07)']}
            />
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContent: {
    alignItems: 'center',
  },
  loadingIcon: {
    marginBottom: 24,
  },
  loadingText: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
  },
  loadingSubtext: {
    fontSize: 16,
  },
  floatingOrb: {
    position: 'absolute',
    borderRadius: 100,
    opacity: 0.1,
  },
  orb1: {
    width: 200,
    height: 200,
    top: 100,
    right: -50,
  },
  orb2: {
    width: 150,
    height: 150,
    bottom: 200,
    left: -30,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 60,
    paddingBottom: 100,
    paddingHorizontal: 20,
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  archetypeIconContainer: {
    marginBottom: 24,
    position: 'relative',
  },
  archetypeIconBackground: {
    width: 140,
    height: 140,
    borderRadius: 70,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  archetypeIcon: {
    fontSize: 56,
  },
  sparkleOverlay: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  congratsText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  archetypeTitle: {
    fontSize: 36,
    fontWeight: '800',
    marginBottom: 16,
    textAlign: 'center',
    fontFamily: Platform.select({
      ios: 'Inter-Bold',
      android: 'Inter-Bold',
      default: 'Inter-Bold, sans-serif'
    }),
  },
  archetypeDescription: {
    fontSize: 18,
    textAlign: 'center',
    lineHeight: 26,
    paddingHorizontal: 20,
  },
  matchScoreCard: {
    marginBottom: 24,
  },
  matchScoreContainer: {
    padding: 24,
  },
  matchScoreHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 20,
  },
  matchScoreTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  progressContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  progressBar: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  matchPercentage: {
    fontSize: 32,
    fontWeight: '800',
  },
  matchScoreDescription: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  debugInfo: {
    marginTop: 16,
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 8,
  },
  debugTitle: {
    fontSize: 12,
    color: '#F59E0B',
    fontWeight: '600',
    marginBottom: 4,
  },
  debugText: {
    fontSize: 10,
    color: '#D1D5DB',
    marginBottom: 2,
  },
  insightsGrid: {
    marginBottom: 24,
  },
  insightRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  insightCard: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
  },
  insightIconContainer: {
    marginBottom: 12,
  },
  insightIconBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  insightTitle: {
    fontSize: 12,
    marginBottom: 4,
    textAlign: 'center',
  },
  insightValue: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  insightSubtext: {
    fontSize: 10,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  strengthsCard: {
    padding: 24,
  },
  careerCard: {
    padding: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  sectionSubtitle: {
    fontSize: 14,
    marginBottom: 20,
    lineHeight: 20,
  },
  strengthsGrid: {
    gap: 12,
  },
  strengthItem: {
    marginBottom: 8,
  },
  strengthBackground: {
    borderRadius: 12,
    padding: 16,
  },
  strengthContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  strengthIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  strengthText: {
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  },
  careerPathsList: {
    gap: 12,
  },
  careerPathItem: {
    marginBottom: 8,
  },
  careerPathBackground: {
    borderRadius: 12,
    padding: 16,
  },
  careerPathContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  careerPathText: {
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  },
  ctaSection: {
    marginBottom: 24,
  },
  ctaCard: {
    padding: 0,
    overflow: 'hidden',
  },
  ctaContent: {
    flexDirection: 'column',
  },
  ctaImage: {
    width: '100%',
    height: 200,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  ctaTextContent: {
    padding: 24,
  },
  ctaTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 12,
  },
  ctaDescription: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 20,
  },
  ctaFeatures: {
    gap: 12,
  },
  ctaFeature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ctaFeatureText: {
    fontSize: 14,
    fontWeight: '500',
  },
  actionsContainer: {
    gap: 16,
  },
  primaryButton: {
    width: '100%',
    height: 56,
  },
  secondaryActions: {
    gap: 12,
  },
  secondaryButton: {
    width: '100%',
    height: 48,
  },
  tertiaryButton: {
    width: '100%',
    height: 44,
  },
});