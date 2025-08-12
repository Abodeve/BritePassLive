import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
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
  ArrowRight, 
  Lightbulb, 
  TrendingUp, 
  Target, 
  Brain,
  Compass,
  Sparkles,
  Users,
  BookOpen,
  Zap
} from 'lucide-react-native';

import { useThemeContext } from '../context/ThemeContext';
import { useDiscoveryContext } from '../context/DiscoveryContext';
import { ArchetypeMatch } from '../lib/tagMatcher';
import GlassCard from '../components/ui/GlassCard';
import GradientButton from '../components/ui/GradientButton';
import BackButton from '../components/ui/BackButton';

export default function LearnMoreScreen() {
  const { theme } = useThemeContext();
  const { generateArchetype } = useDiscoveryContext();
  const [archetype, setArchetype] = useState<ArchetypeMatch | null>(null);
  
  // Animation values
  const pulseScale = useSharedValue(1);
  const sparkleRotation = useSharedValue(0);

  useEffect(() => {
    // Generate archetype from discovery context
    const result = generateArchetype();
    setArchetype(result);
    console.log('📖 Learn More - Archetype:', result);

    // Start subtle animations
    pulseScale.value = withRepeat(
      withTiming(1.03, { duration: 4000 }),
      -1,
      true
    );

    sparkleRotation.value = withRepeat(
      withTiming(360, { duration: 8000 }),
      -1,
      false
    );
  }, []);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const sparkleStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${sparkleRotation.value}deg` }],
  }));

  const handleStartJourney = () => {
    router.push('/onboarding/personal-info');
  };

  // Fallback archetype if none found
  const displayArchetype = archetype || {
    id: 'explorer',
    title: 'The Explorer',
    description: 'You are curious about the world and love discovering new possibilities. Adventure and learning fuel your passion.',
    icon: '🧭',
    tags: [],
    matchScore: 0.75,
    matchedTags: ['curious', 'adaptable', 'learning-focused'],
    strengths: ['Adaptability', 'Learning agility', 'Cultural awareness', 'Innovation'],
    careerPaths: ['Consultant', 'Researcher', 'Travel Writer', 'International Business'],
  };

  const matchPercentage = Math.round((displayArchetype.matchScore || 0.75) * 100);
  const traitCount = displayArchetype.matchedTags?.length || 3;
  const totalTraits = 7; // Approximate total traits considered

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Gradient Background */}
      <LinearGradient
        colors={theme.isDark 
          ? ['#191970', '#8A2BE2', '#000000']
          : ['#E6E9FF', '#D4BFFF', '#F8F9FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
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
        {/* Hero Header */}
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
              <Text style={styles.archetypeIcon}>{displayArchetype.icon}</Text>
            </LinearGradient>
          </Animated.View>
          
          <Text style={[styles.heroTitle, { color: theme.colors.textPrimary }]}>
            You're {displayArchetype.title}
          </Text>
          <Text style={[styles.heroSubtitle, { color: theme.colors.gradientEnd }]}>
            You share {traitCount} of {totalTraits} traits. That's a {matchPercentage}% match.
          </Text>
          <Text style={[styles.heroDescription, { color: theme.colors.textSecondary }]}>
            Your {displayArchetype.title.toLowerCase()} mindset shapes how you approach challenges, 
            build relationships, and create meaningful impact in your career. This isn't just a label—it's 
            a blueprint for understanding your natural strengths and potential.
          </Text>
        </Animated.View>

        {/* Archetype Overview Card */}
        <Animated.View 
          entering={FadeInUp.delay(200).duration(800)}
          style={styles.overviewSection}
        >
          <GlassCard style={styles.overviewCard}>
            <View style={styles.overviewHeader}>
              <View style={styles.overviewIconContainer}>
                <LinearGradient
                  colors={[theme.colors.gradientStart, theme.colors.gradientEnd]}
                  style={styles.overviewIconBg}
                >
                  <Brain color="white" size={24} />
                </LinearGradient>
              </View>
              <Text style={[styles.overviewTitle, { color: theme.colors.textPrimary }]}>
                Your Archetype Profile
              </Text>
            </View>

            <Text style={[styles.overviewDescription, { color: theme.colors.textSecondary }]}>
              {displayArchetype.description}
            </Text>

            <View style={styles.strengthsSection}>
              <Text style={[styles.strengthsTitle, { color: theme.colors.textPrimary }]}>Core Strengths</Text>
              <View style={styles.strengthsList}>
                {displayArchetype.strengths.map((strength, index) => (
                  <Animated.View
                    key={strength}
                    entering={FadeIn.delay(300 + (index * 100)).duration(600)}
                    style={styles.strengthItem}
                  >
                    <View style={[styles.strengthDot, { backgroundColor: theme.colors.gradientEnd }]} />
                    <Text style={[styles.strengthText, { color: theme.colors.textSecondary }]}>{strength}</Text>
                  </Animated.View>
                ))}
              </View>
            </View>

            <View style={styles.careerSection}>
              <Text style={[styles.careerTitle, { color: theme.colors.textPrimary }]}>Ideal Career Paths</Text>
              <View style={styles.careerList}>
                {displayArchetype.careerPaths.map((path, index) => (
                  <Animated.View
                    key={path}
                    entering={FadeIn.delay(400 + (index * 100)).duration(600)}
                    style={styles.careerItem}
                  >
                    <Compass color={theme.colors.gradientEnd} size={16} />
                    <Text style={[styles.careerText, { color: theme.colors.textSecondary }]}>{path}</Text>
                  </Animated.View>
                ))}
              </View>
            </View>
          </GlassCard>
        </Animated.View>

        {/* Why This Matters Section */}
        <Animated.View 
          entering={FadeInUp.delay(300).duration(800)}
          style={styles.whySection}
        >
          <GlassCard style={styles.whyCard}>
            <View style={styles.whyHeader}>
              <Lightbulb color="#F59E0B" size={28} />
              <Text style={[styles.whyTitle, { color: theme.colors.textPrimary }]}>
                What This Says About Your Future
              </Text>
            </View>

            <View style={styles.whyPoints}>
              <Animated.View 
                entering={FadeIn.delay(500).duration(600)}
                style={styles.whyPoint}
              >
                <View style={[styles.whyPointIcon, { backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)' }]}>
                  <Brain color={theme.colors.gradientEnd} size={20} />
                </View>
                <Text style={[styles.whyPointText, { color: theme.colors.textSecondary }]}>
                  Your mindset shapes how you solve problems, grow skills, and build a meaningful career.
                </Text>
              </Animated.View>

              <Animated.View 
                entering={FadeIn.delay(600).duration(600)}
                style={styles.whyPoint}
              >
                <View style={[styles.whyPointIcon, { backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)' }]}>
                  <Target color="#10B981" size={20} />
                </View>
                <Text style={[styles.whyPointText, { color: theme.colors.textSecondary }]}>
                  Understanding your type helps you navigate options that align with your strengths.
                </Text>
              </Animated.View>

              <Animated.View 
                entering={FadeIn.delay(700).duration(600)}
                style={styles.whyPoint}
              >
                <View style={[styles.whyPointIcon, { backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)' }]}>
                  <Sparkles color="#7C3AED" size={20} />
                </View>
                <Text style={[styles.whyPointText, { color: theme.colors.textSecondary }]}>
                  You deserve guidance that's designed around who you are — not just your CV.
                </Text>
              </Animated.View>

              <Animated.View 
                entering={FadeIn.delay(800).duration(600)}
                style={styles.whyPoint}
              >
                <View style={[styles.whyPointIcon, { backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)' }]}>
                  <TrendingUp color="#F59E0B" size={20} />
                </View>
                <Text style={[styles.whyPointText, { color: theme.colors.textSecondary }]}>
                  Your archetype reveals untapped potential and growth opportunities waiting to be unlocked.
                </Text>
              </Animated.View>
            </View>
          </GlassCard>
        </Animated.View>

        {/* What You'll Unlock Section */}
        <Animated.View 
          entering={FadeInUp.delay(400).duration(800)}
          style={styles.unlockSection}
        >
          <Text style={[styles.unlockTitle, { color: theme.colors.textPrimary }]}>
            What You'll Unlock by Joining BritePass
          </Text>
          
          <View style={styles.benefitsGrid}>
            <Animated.View 
              entering={FadeIn.delay(600).duration(600)}
              style={styles.benefitCard}
            >
              <GlassCard style={styles.benefitCardInner}>
                <View style={styles.benefitIcon}>
                  <LinearGradient
                    colors={['#22D3EE', '#7C3AED']}
                    style={styles.benefitIconBg}
                  >
                    <BookOpen color="white" size={24} />
                  </LinearGradient>
                </View>
                <Text style={[styles.benefitTitle, { color: theme.colors.textPrimary }]}>
                  Personalized Learning Paths
                </Text>
                <Text style={[styles.benefitDescription, { color: theme.colors.textSecondary }]}>
                  Courses and skills tailored to your archetype
                </Text>
              </GlassCard>
            </Animated.View>

            <Animated.View 
              entering={FadeIn.delay(700).duration(600)}
              style={styles.benefitCard}
            >
              <GlassCard style={styles.benefitCardInner}>
                <View style={styles.benefitIcon}>
                  <LinearGradient
                    colors={['#10B981', '#059669']}
                    style={styles.benefitIconBg}
                  >
                    <TrendingUp color="white" size={24} />
                  </LinearGradient>
                </View>
                <Text style={[styles.benefitTitle, { color: theme.colors.textPrimary }]}>
                  Real-Time Salary Insights
                </Text>
                <Text style={[styles.benefitDescription, { color: theme.colors.textSecondary }]}>
                  Know your market worth in real time
                </Text>
              </GlassCard>
            </Animated.View>

            <Animated.View 
              entering={FadeIn.delay(800).duration(600)}
              style={styles.benefitCard}
            >
              <GlassCard style={styles.benefitCardInner}>
                <View style={styles.benefitIcon}>
                  <LinearGradient
                    colors={['#F59E0B', '#D97706']}
                    style={styles.benefitIconBg}
                  >
                    <Target color="white" size={24} />
                  </LinearGradient>
                </View>
                <Text style={[styles.benefitTitle, { color: theme.colors.textPrimary }]}>
                  Skill-Based Roadmaps
                </Text>
                <Text style={[styles.benefitDescription, { color: theme.colors.textSecondary }]}>
                  Up-skilling pathways and guidance
                </Text>
              </GlassCard>
            </Animated.View>

            <Animated.View 
              entering={FadeIn.delay(900).duration(600)}
              style={styles.benefitCard}
            >
              <GlassCard style={styles.benefitCardInner}>
                <View style={styles.benefitIcon}>
                  <LinearGradient
                    colors={['#EF4444', '#DC2626']}
                    style={styles.benefitIconBg}
                  >
                    <Brain color="white" size={24} />
                  </LinearGradient>
                </View>
                <Text style={[styles.benefitTitle, { color: theme.colors.textPrimary }]}>
                  AI-Powered Recommendations
                </Text>
                <Text style={[styles.benefitDescription, { color: theme.colors.textSecondary }]}>
                  Smart suggestions that evolve with you
                </Text>
              </GlassCard>
            </Animated.View>

            <Animated.View 
              entering={FadeIn.delay(1000).duration(600)}
              style={styles.benefitCard}
            >
              <GlassCard style={styles.benefitCardInner}>
                <View style={styles.benefitIcon}>
                  <LinearGradient
                    colors={['#8B5CF6', '#7C3AED']}
                    style={styles.benefitIconBg}
                  >
                    <Zap color="white" size={24} />
                  </LinearGradient>
                </View>
                <Text style={[styles.benefitTitle, { color: theme.colors.textPrimary }]}>
                  Future-Proof Opportunities
                </Text>
                <Text style={[styles.benefitDescription, { color: theme.colors.textSecondary }]}>
                  Stay ahead of industry trends in your domain
                </Text>
              </GlassCard>
            </Animated.View>
          </View>
        </Animated.View>

        {/* Call to Action */}
        <Animated.View 
          entering={FadeInUp.delay(500).duration(800)}
          style={styles.ctaSection}
        >
          <GlassCard style={styles.ctaCard}>
            <Image
              source={{ uri: 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg' }}
              style={styles.ctaImage}
            />
            <View style={styles.ctaContent}>
              <Text style={[styles.ctaTitle, { color: theme.colors.textPrimary }]}>
                Start a journey that actually fits who you are.
              </Text>
              <Text style={[styles.ctaDescription, { color: theme.colors.textSecondary }]}>
                Your {displayArchetype.title.toLowerCase()} nature is your superpower. 
                Let's build a career that celebrates and amplifies what makes you unique.
              </Text>
              
              <GradientButton
                title="Start My Journey"
                onPress={handleStartJourney}
                icon={<ArrowRight color="white" size={20} />}
                style={styles.ctaButton}
                gradientColors={['#22D3EE', '#7C3AED']}
              />
            </View>
          </GlassCard>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  },
  archetypeIconBackground: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
  },
  archetypeIcon: {
    fontSize: 40,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
    fontFamily: Platform.select({
      ios: 'Inter-Bold',
      android: 'Inter-Bold',
      default: 'Inter-Bold, sans-serif'
    }),
  },
  heroSubtitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  heroDescription: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 10,
  },
  overviewSection: {
    marginBottom: 24,
  },
  overviewCard: {
    padding: 24,
  },
  overviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  overviewIconContainer: {
    marginRight: 4,
  },
  overviewIconBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  overviewTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  overviewDescription: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 24,
  },
  strengthsSection: {
    marginBottom: 24,
  },
  strengthsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  strengthsList: {
    gap: 8,
  },
  strengthItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  strengthDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  strengthText: {
    fontSize: 14,
    flex: 1,
  },
  careerSection: {
    marginBottom: 8,
  },
  careerTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  careerList: {
    gap: 8,
  },
  careerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  careerText: {
    fontSize: 14,
    flex: 1,
  },
  whySection: {
    marginBottom: 24,
  },
  whyCard: {
    padding: 24,
  },
  whyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  whyTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  whyPoints: {
    gap: 16,
  },
  whyPoint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  whyPointIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  whyPointText: {
    fontSize: 16,
    lineHeight: 24,
    flex: 1,
  },
  unlockSection: {
    marginBottom: 24,
  },
  unlockTitle: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 24,
  },
  benefitsGrid: {
    gap: 16,
  },
  benefitCard: {
    width: '100%',
  },
  benefitCardInner: {
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  benefitIcon: {
    marginRight: 4,
  },
  benefitIconBg: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  benefitTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    flex: 1,
  },
  benefitDescription: {
    fontSize: 14,
    lineHeight: 20,
    flex: 1,
  },
  ctaSection: {
    marginBottom: 20,
  },
  ctaCard: {
    padding: 0,
    overflow: 'hidden',
  },
  ctaImage: {
    width: '100%',
    height: 180,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  ctaContent: {
    padding: 24,
    alignItems: 'center',
  },
  ctaTitle: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  ctaDescription: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  ctaButton: {
    width: '100%',
    height: 56,
  },
});