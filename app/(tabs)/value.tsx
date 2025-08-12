import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Platform,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';
import { useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Lock, Check, X, ExternalLink, Sparkles, TrendingUp, Lightbulb, GraduationCap, Target, Zap } from 'lucide-react-native';
import { router } from 'expo-router';

import { useThemeContext } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';
import { useProfile } from '@/hooks/useProfile';
import { useLevel } from '@/context/LevelContext';
import { useSyncedPremiumInsights } from '@/hooks/useSyncedPremiumInsights';
import { LEVEL_CONFIG } from '@/lib/types';
import { supabase } from '@/lib/supabase';
import GradientButton from '@/components/ui/GradientButton';
import GlassCard from '@/components/ui/GlassCard';
import UpgradePrompt from '@/components/ui/UpgradePrompt';
import Tooltip from '@/components/ui/Tooltip';

const PREMIUM_FEATURES = [
  { name: 'Salary Estimates', free: true },
  { name: 'AI Career Insights', free: false },
  { name: 'Learning Path', free: false },
  { name: 'Industry Reports', free: false },
  { name: 'Skill Gap Analysis', free: false },
];

// Maximum premium insights per day
const MAX_PREMIUM_INSIGHTS_PER_DAY = 10;

export default function ValueScreen() {
  const { theme } = useThemeContext();
  const toast = useToast();
  const { profile, loading: profileLoading, getProfile, saveProfile, refreshProfile } = useProfile();
  const { level, valueSearchCount, incrementValueSearchCount } = useLevel();
  const [userId, setUserId] = useState<string | null>(null);
  const [calcLoading, setCalcLoading] = useState(false);
  const [premiumLoading, setPremiumLoading] = useState(false);
  const [upgradeLoading, setUpgradeLoading] = useState(false);
  const [salaryData, setSalaryData] = useState(null);
  const [searchCount, setSearchCount] = useState<number>(valueSearchCount);
  const [showUpgradePrompt, setShowUpgradePrompt] = useState(false);
  const [premiumInsightsUsed, setPremiumInsightsUsed] = useState(0);

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.id) setUserId(user.id);
    };
    fetchUser();
  }, []);

  const {
    premiumInsights,
    setPremiumInsights,
    saveInsights,
    refreshInsights,
    loading: premiumSyncLoading
  } = useSyncedPremiumInsights(userId);
  
  useEffect(() => {
    if (level === 'premium' || level === 'pro') {
      setSalaryData(null);
      setShowUpgradePrompt(false);
    }
  }, [level]);

  // Initialize premium insights count
  useEffect(() => {
    if (profile) {
      // Check if premium_insight_date is today
      const today = new Date().toISOString().split('T')[0];
      const lastInsightDate = profile.premium_insight_date ? 
        new Date(profile.premium_insight_date).toISOString().split('T')[0] : null;
      
      if (lastInsightDate === today) {
        // If date is today, use the stored count
        setPremiumInsightsUsed(profile.premium_insight_count || 0);
      } else {
        // If date is not today, reset count to 0
        setPremiumInsightsUsed(0);
      }
    }
  }, [profile]);

  const pulse = useSharedValue(1);
  const sparkle = useSharedValue(0);
  
  useEffect(() => {
    pulse.value = withRepeat(withTiming(1.05, { duration: 3000 }), -1, true);
    sparkle.value = withRepeat(withTiming(360, { duration: 8000 }), -1, false);
  }, []);

  useEffect(() => {
    if (level === 'free' && premiumInsights) {
      console.log("🧹 Clearing premium insights for free user");
      setPremiumInsights(null);
    }
  }, [level, premiumInsights]);

  const orbStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const sparkleStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${sparkle.value}deg` }],
  }));

  const { valueSearchLimit } = LEVEL_CONFIG[level];
  const remainingSearches = valueSearchLimit - searchCount;
  const canSearch = remainingSearches > 0 || level !== 'free';

  useEffect(() => {
    loadProfile();
    setSearchCount(valueSearchCount);
    if (level === 'free' && remainingSearches <= 0) {
      setShowUpgradePrompt(true);
    }
  }, [valueSearchCount]);

  useFocusEffect(
    React.useCallback(() => {
      setSalaryData(null);
      loadProfile();
    }, [])
  );

  const loadProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.id) await getProfile(user.id);
    } catch (error) {
      console.error('Failed to load profile:', error);
      toast.showToast('Failed to load profile', 'error');
    }
  };

  const formatCurrency = (value: number, currencyCode: string = 'EUR') => {
    try {
      return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: currencyCode,
        maximumFractionDigits: 0,
      }).format(value);
    } catch (err) {
      return `${value.toLocaleString()} ${currencyCode}`;
    }
  };

  const normalizeProfile = (rawProfile: any) => {
  let domain;
  try {
    if (typeof rawProfile.domain === 'string') {
      try {
        domain = JSON.parse(rawProfile.domain);
      } catch {
        domain = {
          name: rawProfile.domain,
          key: rawProfile.domain,
          industry: rawProfile.industry || '',
        };
      }
    } else if (rawProfile.domain && typeof rawProfile.domain === 'object') {
      domain = {
        name: rawProfile.domain.name || rawProfile.domain.toString(),
        key: rawProfile.domain.key || rawProfile.domain.name || rawProfile.domain.toString(),
        industry: rawProfile.domain.industry || rawProfile.industry || '',
      };
    } else {
      domain = {
        name: 'Unknown',
        key: 'Unknown',
        industry: rawProfile.industry || '',
      };
    }
  } catch (error) {
    console.error('❌ Error normalizing domain:', error);
    domain = {
      name: rawProfile.domain?.toString() || 'Unknown',
      key: rawProfile.domain?.toString() || 'Unknown',
      industry: rawProfile.industry || '',
    };
  }

  return {
    firstName: rawProfile.firstName || '',
    domain,
    experiences: rawProfile.experiences || [],
    skills: rawProfile.skills || [],
    education: {
      degreeType: rawProfile.degreeType || rawProfile.education?.degreeType || '',
      fieldOfStudy: rawProfile.fieldOfStudy || rawProfile.education?.fieldOfStudy || '',
    },
    careerAspirations: rawProfile.careerAspirations || '',
    city: rawProfile.city || '',
    country: rawProfile.country || '',
    personalityTraits: rawProfile.personalityTraits || [],
  };
};
  
  const handleCalculate = async () => {
    if (!profile) return toast.showToast('Please complete your profile first', 'warning');
    if (!canSearch) {
      setShowUpgradePrompt(true);
      return;
    }

    setCalcLoading(true);
    setSalaryData(null);
    let responseData;

    try {
      const apiUrl = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/calculate-value`;
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profile),
      });

      responseData = await res.json();
      console.log("🎯 Salary API Response:", responseData);

      if (!res.ok) throw new Error(responseData.error || 'Calculation failed');

      setSalaryData({
        ...responseData,
        currencyCode: responseData.currencyCode || 'EUR',
      });

      toast.showToast("Market worth calculated!", "success");

      if (level === 'free') {
        const newCount = searchCount + 1;
        setSearchCount(newCount);
        await incrementValueSearchCount();
        const remaining = valueSearchLimit - newCount;
        toast.showToast(
          remaining > 1
            ? `You have ${remaining} free value searches remaining`
            : remaining === 1
            ? 'This was your last free search. Upgrade to continue!'
            : 'Free search limit reached. Upgrade to continue.',
          remaining ? 'info' : 'warning'
        );
      }
    } catch (err) {
      toast.showToast(err.message ?? 'Failed to calculate value', 'error');
    } finally {
      setCalcLoading(false);
    }
  };
  
  const handleCalculatePremium = async () => {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();

    if (sessionError || !session) {
      console.warn('⚠️ No session found:', sessionError);
      toast.showToast('You must be signed in to calculate premium insights', 'error');
      return;
    }

    if (!profile) {
      console.warn('⚠️ No profile found. Cannot proceed.');
      toast.showToast('Please complete your profile first', 'error');
      return;
    }

    // Check if premium insights limit is reached
    if (premiumInsightsUsed >= MAX_PREMIUM_INSIGHTS_PER_DAY) {
      toast.showToast('You have used all 10 premium sessions for today.', 'warning');
      return;
    }

    try {
      setPremiumLoading(true);
      setPremiumInsights(null);

      const payload = normalizeProfile(profile);
      console.log("🕵️ Full profile object before normalization:", profile);
      console.log("👤 Normalized profile firstName:", payload.firstName);
      console.log('📤 Sending premium payload to edge function:', JSON.stringify(payload, null, 2));

      const apiUrl = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/premium-value`;

      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      // Handle daily limit error gracefully
      if (res.status === 429) {
        console.warn('⛔ Premium daily limit reached');
        toast.showToast("You've hit your daily limit of 10 premium insight requests. Try again tomorrow.", 'warning');
        return;
      }

      if (!res.ok) {
        const errorText = await res.text();
        console.error(`❌ Edge function error ${res.status}:`, errorText);
        throw new Error(`Server returned ${res.status}: ${errorText}`);
      }

      const data = await res.json();
      console.log('✅ Premium API response received in app:', JSON.stringify(data, null, 2));

      if (!data || Object.keys(data).length === 0) {
        console.warn('⚠️ Empty or malformed response received:', data);
        toast.showToast('Received incomplete insights. Please try again later.', 'warning');
        return;
      }

      await saveInsights(data);
      await refreshInsights();

      // Update premium insights count and date
      const today = new Date().toISOString();
      const newCount = premiumInsightsUsed + 1;
      setPremiumInsightsUsed(newCount);

      // Save updated count to profile
      if (profile) {
        const updatedProfile = {
          ...profile,
          premium_insight_count: newCount,
          premium_insight_date: today
        };
        await saveProfile(updatedProfile);
        await refreshProfile();
      }

    } catch (error) {
      console.error('❌ Premium calculation error:', error);
      toast.showToast(error.message || 'Failed to calculate premium insights', 'error');
    } finally {
      setPremiumLoading(false);
    }
  };
  
  const handleUpgrade = async () => {
    try {
      setUpgradeLoading(true);
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;

      const response = await fetch(`${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/stripe-checkout`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session?.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          price_id: 'price_1RNrl7AG1wrH5SluuUBiCEcB',
          success_url: `${window.location.origin}/success`,
          cancel_url: `${window.location.origin}/cancel`,
        }),
      });

      const { url, error } = await response.json();
      if (error) throw new Error(error);
      if (!url) throw new Error('No checkout URL returned');

      window.location.href = url;
    } catch (error) {
      console.error('Upgrade error:', error);
      toast.showToast('Failed to start upgrade process', 'error');
    } finally {
      setUpgradeLoading(false);
    }
  };

  const navigateToScreen = (screen: string) => {
    router.push(screen);
  };

  console.log("🧪 Render Check — Level:", level);
  console.log("🧪 SalaryData:", salaryData);
  console.log("🧪 PremiumInsights:", premiumInsights);
  console.log("🧪 CanSearch:", canSearch);

  const domainName = (() => {
  const domain = salaryData?.profile?.domain;
  if (!domain) return 'Professional';
  if (typeof domain === 'object') return domain.name || 'Professional';
  return domain;
})();
  
  if (profileLoading || !profile) {
    return (
      <View style={[styles.container, styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.gradientEnd} />
      </View>
    );
  }

  if (!canSearch && level === 'free') {
    return (
      <LinearGradient
        colors={theme.isDark 
          ? ['#191970', '#8A2BE2', '#000000'] 
          : ['#E6E9FF', '#D4BFFF', '#F8F9FF']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.gradientContainer}
      >
        <View style={styles.upgradeCenter}>
          <UpgradePrompt
            requiredLevel="premium"
            title="Unlock Unlimited Value Searches"
            description="You've reached your free search limit. Upgrade to Premium to unlock unlimited value searches and more features!"
          />
        </View>
      </LinearGradient>
    );
  }

  const avatarSource = profile?.avatarUrl
  ? { uri: `${profile.avatarUrl}?t=${Date.now()}` }
  : require('../../assets/images/logo.png');

  return (
    <LinearGradient
      colors={theme.isDark 
        ? ['#191970', '#8A2BE2', '#000000'] 
        : ['#E6E9FF', '#D4BFFF', '#F8F9FF']}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={styles.container}
    >
      {/* Floating Orbs */}
      <Animated.View style={[styles.floatingOrb, styles.orb1, orbStyle, { 
        backgroundColor: theme.isDark ? '#22D3EE' : 'rgba(34, 211, 238, 0.3)' 
      }]} />
      <Animated.View style={[styles.floatingOrb, styles.orb2, sparkleStyle, { 
        backgroundColor: theme.isDark ? '#7C3AED' : 'rgba(124, 58, 237, 0.3)' 
      }]} />

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.delay(100).duration(600)}>
          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
            Discover Your Value, {profile?.firstName || 'User'}
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Unlock your true market potential
            <Tooltip 
              content="We analyze your skills, experience, and location to estimate your market value."
              position="bottom"
              iconType="info"
              style={{ marginLeft: 8 }}
            />
          </Text>
        </Animated.View>

        <Animated.View 
          entering={FadeInDown.delay(200).duration(600)}
          style={styles.avatarContainer}
        >
          <Animated.Image
            source={avatarSource}
            style={[styles.avatar, orbStyle, { borderColor: theme.colors.gradientStart }]}
            resizeMode="cover"
          />
          <Animated.View style={[styles.avatarGlow, sparkleStyle, { 
            backgroundColor: theme.isDark 
              ? 'rgba(138, 43, 226, 0.1)' 
              : 'rgba(138, 43, 226, 0.05)' 
          }]} />
        </Animated.View>
        
        {/* Freemium Button */}
        {level === 'free' && canSearch && (
          <Animated.View entering={FadeInUp.delay(300).duration(600)}>
            <GradientButton
              title={calcLoading ? "Calculating..." : "Calculate My Market Worth"}
              onPress={handleCalculate}
              loading={calcLoading}
              style={[styles.button, styles.enhancedButton]}
              gradientColors={['#FF6B35', '#F7931E']}
            />
            <View style={styles.tooltipContainer}>
              <Tooltip
                content="This will estimate your salary range based on your profile data, skills, and location."
                position="bottom"
                width={280}
              />
            </View>
          </Animated.View>
        )}

        {/* Premium Button */}
        {(level === 'premium' || level === 'pro') && (
          <Animated.View entering={FadeInUp.delay(300).duration(600)}>
            <GradientButton
              title={premiumLoading ? "Analyzing..." : "Calculate Premium Insights"}
              onPress={handleCalculatePremium}
              loading={premiumLoading}
              icon={<Sparkles color="white" size={20} />}
              style={[styles.button, styles.premiumButton, styles.enhancedButton]}
              gradientColors={['#22D3EE', '#7C3AED']}
              disabled={premiumInsightsUsed >= MAX_PREMIUM_INSIGHTS_PER_DAY}
            />
            <View style={styles.tooltipContainer}>
              <Tooltip
                content="Premium analysis includes AI-powered career insights, skill gap analysis, and personalized recommendations."
                position="bottom"
                width={280}
              />
            </View>
            
            {/* Premium insights usage indicator */}
            <Text style={[styles.insightUsageText, { color: theme.colors.textSecondary }]}>
              You have used {premiumInsightsUsed} of {MAX_PREMIUM_INSIGHTS_PER_DAY} premium insights today.
            </Text>
            
            {/* Limit reset reminder */}
            <Text style={[styles.limitResetText, { color: theme.colors.textMuted }]}>
              Limit resets at midnight. Premium users receive 10 insights per day.
            </Text>
          </Animated.View>
        )}

        {/* Freemium Result */}
        {salaryData && level === 'free' && !premiumInsights && (
          <Animated.View entering={FadeInUp.delay(400).duration(600)}>
            <GlassCard style={[styles.glassCard, styles.enhancedCard]}>
              <LinearGradient
                colors={theme.isDark 
                  ? ['rgba(255, 107, 53, 0.1)', 'rgba(247, 147, 30, 0.1)']
                  : ['rgba(255, 107, 53, 0.05)', 'rgba(247, 147, 30, 0.05)']}
                style={styles.cardGradientOverlay}
              />
              <Text style={[styles.jobTitle, { color: theme.colors.textPrimary }]}>
                {domainName}
                <Tooltip
                  content="This is based on your selected domain in your profile."
                  position="right"
                  style={{ marginLeft: 8 }}
                />
              </Text>
              <Text style={[styles.salaryRange, { color: theme.colors.textPrimary }]}>
                {formatCurrency(salaryData.salary.min, salaryData.currencyCode)} – {formatCurrency(salaryData.salary.max, salaryData.currencyCode)}
                <Tooltip
                  content="This range represents the 25th to 75th percentile of salaries in your field and location."
                  position="top"
                  style={{ marginLeft: 8 }}
                />
              </Text>
              <Text style={[styles.targetSalary, { color: theme.colors.gradientEnd }]}>
                Target: {formatCurrency(salaryData.salary.median, salaryData.currencyCode)}
                <Tooltip
                  content="This is the median salary for your role, experience level, and location."
                  position="bottom"
                  style={{ marginLeft: 8 }}
                />
              </Text>
              <Text style={[styles.rationale, { color: theme.colors.textSecondary }]}>
                {salaryData.rationale || 'No rationale available'}
              </Text>
            </GlassCard>
          </Animated.View>
        )}

      {/* Premium Result */}
{premiumInsights && (level === 'premium' || level === 'pro') && (
  <Animated.View entering={FadeInUp.delay(400).duration(600)}>
    <GlassCard style={[styles.premiumCard, styles.enhancedCard]}>
      <LinearGradient
        colors={theme.isDark 
          ? ['rgba(34, 211, 238, 0.1)', 'rgba(124, 58, 237, 0.1)']
          : ['rgba(34, 211, 238, 0.05)', 'rgba(124, 58, 237, 0.05)']}
        style={styles.cardGradientOverlay}
      />
      
      <Animated.View 
        entering={FadeInDown.delay(500).duration(600)}
        style={styles.premiumHeader}
      >
        <Animated.View style={sparkleStyle}>
          <Sparkles color={theme.colors.gradientEnd} size={24} />
        </Animated.View>
        <Text style={[styles.premiumTitle, { color: theme.colors.textPrimary }]}>
          Premium Insights
          <Tooltip
            content="AI-powered analysis of your career potential and market value."
            position="right"
            style={{ marginLeft: 8 }}
          />
        </Text>
      </Animated.View>

      {/* Introduction with fallback if "User" is present */}
      {premiumInsights.introduction?.includes('User') ? (
        <Text style={[styles.premiumIntro, { color: theme.colors.textSecondary }]}>
          Preparing personalized insights...
        </Text>
      ) : (
        <Text style={[styles.premiumIntro, { color: theme.colors.textSecondary }]}>
          {premiumInsights.introduction}
        </Text>
      )}

      {premiumInsights.salary_estimate && (
        <Animated.View entering={FadeInUp.delay(600).duration(600)}>
          <Text style={[styles.premiumSalaryRange, { color: theme.colors.textPrimary }]}>
            {formatCurrency(premiumInsights.salary_estimate.min, premiumInsights.currencyCode)} – {formatCurrency(premiumInsights.salary_estimate.max, premiumInsights.currencyCode)}
            <Tooltip
              content="This range is based on your skills, experience, and location data."
              position="top"
              style={{ marginLeft: 8 }}
            />
          </Text>
          <Text style={[styles.premiumTargetSalary, { color: theme.colors.gradientEnd }]}>
            Target: {formatCurrency(premiumInsights.salary_estimate.median, premiumInsights.currencyCode)}
          </Text>

          <View style={[styles.insightContainer, styles.enhancedInsight, { 
            backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
            borderColor: theme.colors.cardBorder
          }]}>
            <LinearGradient
              colors={theme.isDark 
                ? ['rgba(34, 211, 238, 0.1)', 'rgba(124, 58, 237, 0.1)']
                : ['rgba(34, 211, 238, 0.05)', 'rgba(124, 58, 237, 0.05)']}
              style={styles.insightGradient}
            />
            <TrendingUp color={theme.colors.gradientEnd} size={20} />
            <Text style={[styles.insightText, { color: theme.colors.textSecondary }]}>
              {premiumInsights.salary_estimate.rationale}
            </Text>
          </View>
        </Animated.View>
      )}

      {premiumInsights.career_direction_advice?.why && (
        <Animated.View entering={FadeInUp.delay(700).duration(600)}>
          <View style={[styles.insightContainer, styles.enhancedInsight, { 
            backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
            borderColor: theme.colors.cardBorder
          }]}>
            <LinearGradient
              colors={theme.isDark 
                ? ['rgba(245, 158, 11, 0.1)', 'rgba(217, 119, 6, 0.1)']
                : ['rgba(245, 158, 11, 0.05)', 'rgba(217, 119, 6, 0.05)']}
              style={styles.insightGradient}
            />
            <Lightbulb color="#F59E0B" size={20} />
            <Text style={[styles.adviceText, { color: theme.colors.textPrimary }]}>
              {premiumInsights.career_direction_advice.why}
            </Text>
            <Tooltip
              content="This advice is based on your career aspirations and current market trends."
              position="bottom"
              style={{ marginLeft: 8 }}
            />
          </View>
        </Animated.View>
      )}

      {premiumInsights.personal_development_suggestion?.suggestion && (
        <Animated.View entering={FadeInUp.delay(800).duration(600)}>
          <View style={[styles.insightContainer, styles.enhancedInsight, { 
            backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
            borderColor: theme.colors.cardBorder
          }]}>
            <LinearGradient
              colors={theme.isDark 
                ? ['rgba(16, 185, 129, 0.1)', 'rgba(5, 150, 105, 0.1)']
                : ['rgba(16, 185, 129, 0.05)', 'rgba(5, 150, 105, 0.05)']}
              style={styles.insightGradient}
            />
            <Lightbulb color="#10B981" size={20} />
            <Text style={[styles.adviceText, { color: theme.colors.textPrimary }]}>
              {premiumInsights.personal_development_suggestion.suggestion}
            </Text>
          </View>
        </Animated.View>
      )}

      {/* Explore More Icons */}
      <View style={styles.navigationIcons}>
        <Animated.View entering={FadeInDown.delay(900).duration(600)}>
          <Text style={[styles.exploreMoreText, { color: theme.colors.textPrimary }]}>Explore More Insights:</Text>
          <View style={styles.iconRow}>
            <TouchableOpacity 
              style={styles.navIconButton}
              onPress={() => navigateToScreen('/(tabs)/courses')}
            >
              <LinearGradient
                colors={[theme.colors.gradientStart, theme.colors.gradientEnd]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.navIconCircle, styles.enhancedNavIcon]}
              >
                <GraduationCap color="white" size={20} />
              </LinearGradient>
              <Text style={[styles.navIconText, { color: theme.colors.textPrimary }]}>Courses</Text>
              <Tooltip
                content="Personalized course recommendations based on your skill gaps."
                position="top"
                size="small"
              />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.navIconButton}
              onPress={() => navigateToScreen('/(tabs)/path-builder')}
            >
              <LinearGradient
                colors={[theme.colors.gradientStart, theme.colors.gradientEnd]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.navIconCircle, styles.enhancedNavIcon]}
              >
                <Target color="white" size={20} />
              </LinearGradient>
              <Text style={[styles.navIconText, { color: theme.colors.textPrimary }]}>Career Path</Text>
              <Tooltip
                content="Explore potential career paths based on your profile."
                position="top"
                size="small"
              />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.navIconButton}
              onPress={() => navigateToScreen('/(tabs)/skills')}
            >
              <LinearGradient
                colors={[theme.colors.gradientStart, theme.colors.gradientEnd]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.navIconCircle, styles.enhancedNavIcon]}
              >
                <Zap color="white" size={20} />
              </LinearGradient>
              <Text style={[styles.navIconText, { color: theme.colors.textPrimary }]}>Skills</Text>
              <Tooltip
                content="Analyze your skill gaps and growth opportunities."
                position="top"
                size="small"
              />
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </GlassCard>
  </Animated.View>
)}

        {/* Freemium Upsell */}
        {level === 'free' && !premiumInsights && salaryData && remainingSearches > 0 && (
          <Animated.View entering={FadeInUp.delay(500).duration(600)}>
            <GlassCard style={[styles.upgradeCard, styles.enhancedCard]}>
              <LinearGradient
                colors={theme.isDark 
                  ? ['rgba(124, 58, 237, 0.1)', 'rgba(139, 92, 246, 0.1)']
                  : ['rgba(124, 58, 237, 0.05)', 'rgba(139, 92, 246, 0.05)']}
                style={styles.cardGradientOverlay}
              />
              
              <Text style={[styles.upgradeTitle, { color: theme.colors.textPrimary }]}>Unlock Premium Insights</Text>
              <Text style={[styles.upgradeDescription, { color: theme.colors.textSecondary }]}>
                Get detailed AI-powered career insights, personalized learning paths, and unlimited salary estimates with Premium.
              </Text>

              <View style={styles.featureTable}>
                {PREMIUM_FEATURES.map((feature, index) => (
                  <Animated.View 
                    key={index} 
                    entering={FadeInUp.delay(600 + (index * 100)).duration(400)}
                    style={[styles.featureRow, { borderBottomColor: theme.colors.divider }]}
                  >
                    <View style={styles.featureNameContainer}>
                      {feature.free ? (
                        <View style={styles.featureIconContainer}>
                          <Check size={20} color={theme.colors.success} />
                        </View>
                      ) : (
                        <View style={[styles.featureIconContainer, styles.premiumFeatureIcon, { 
                          backgroundColor: theme.isDark ? 'rgba(124, 58, 237, 0.2)' : 'rgba(124, 58, 237, 0.1)' 
                        }]}>
                          <Lock size={20} color={theme.colors.gradientEnd} />
                        </View>
                      )}
                      <Text style={[styles.featureName, { color: theme.colors.textPrimary }]}>
                        {feature.name}
                        {!feature.free && (
                          <Tooltip
                            content={getFeatureTooltip(feature.name)}
                            position="right"
                            size="small"
                            style={{ marginLeft: 4 }}
                          />
                        )}
                      </Text>
                    </View>
                    <Text style={[
                      styles.featureStatus,
                      { color: feature.free ? theme.colors.success : theme.colors.gradientEnd }
                    ]}>
                      {feature.free ? 'Included' : 'Premium'}
                    </Text>
                  </Animated.View>
                ))}
              </View>

              <GradientButton
                title="Upgrade to Premium"
                onPress={handleUpgrade}
                icon={<ExternalLink color="white" size={20} />}
                style={[styles.upgradeButton, styles.enhancedButton]}
                loading={upgradeLoading}
                gradientColors={['#7C3AED', '#8B5CF6']}
              />

              <Text style={[styles.promoPrice, { color: theme.colors.gradientEnd }]}>
                {/*Limited Offer: Only {formatCurrency(4.99, 'EUR')}/month*/}
              </Text>
            </GlassCard>
          </Animated.View>
        )}

        {/* Freemium Search Count */}
        {level === 'free' && remainingSearches > 0 && (
          <Animated.View entering={FadeInUp.delay(600).duration(600)}>
            <Text style={[styles.searchCount, { color: theme.colors.textSecondary }]}>
              {remainingSearches} free {remainingSearches === 1 ? 'search' : 'searches'} remaining
              <Tooltip
                content="Free users get 3 value searches. Upgrade to Premium for unlimited searches."
                position="top"
                style={{ marginLeft: 8 }}
              />
            </Text>
          </Animated.View>
        )}
     
      </ScrollView>
    </LinearGradient>
  );
}

// Helper function to get feature tooltips
function getFeatureTooltip(featureName: string): string {
  switch (featureName) {
    case 'AI Career Insights':
      return "Get personalized career advice powered by AI based on your skills and experience.";
    case 'Learning Path':
      return "Receive customized learning recommendations to help you reach your career goals.";
    case 'Industry Reports':
      return "Access detailed reports on trends and opportunities in your industry.";
    case 'Skill Gap Analysis':
      return "Identify the skills you need to develop to advance your career.";
    default:
      return "Upgrade to Premium to unlock this feature.";
  }
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContainer: {
    alignItems: 'center',
    padding: 20,
    paddingBottom: 100,
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    marginTop: 60,
    textAlign: 'center',
    fontFamily: Platform.select({ ios: 'Inter-ExtraBold', android: 'Inter-ExtraBold', default: 'sans-serif' }),
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 28,
    textAlign: 'center',
  },
  avatarContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 28,
    position: 'relative',
  },
  avatar: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 3,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  avatarGlow: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    top: -10,
    left: -10,
    zIndex: -1,
  },
  button: {
    width: '100%',
    marginBottom: 16,
  },
  enhancedButton: {
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  premiumButton: {
    marginBottom: 8,
  },
  glassCard: {
    width: '100%',
    marginBottom: 20,
    padding: 20,
    borderRadius: 16,
    position: 'relative',
    overflow: 'hidden',
  },
  enhancedCard: {
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 12,
  },
  cardGradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 16,
  },
  premiumCard: {
    width: '100%',
    marginBottom: 20,
    padding: 20,
    borderRadius: 16,
    position: 'relative',
    overflow: 'hidden',
  },
  premiumHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
    zIndex: 1,
  },
  premiumTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  premiumIntro: {
    fontSize: 15,
    marginBottom: 16,
    lineHeight: 22,
    zIndex: 1,
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    zIndex: 1,
  },
  salaryRange: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 4,
    zIndex: 1,
  },
  targetSalary: {
    fontSize: 16,
    marginBottom: 12,
    zIndex: 1,
  },
  premiumSalaryRange: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 4,
    zIndex: 1,
  },
  premiumTargetSalary: {
    fontSize: 16,
    marginBottom: 16,
    zIndex: 1,
  },
  rationale: {
    fontSize: 14,
    lineHeight: 20,
    zIndex: 1,
  },
  insightContainer: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    gap: 12,
    alignItems: 'flex-start',
    position: 'relative',
    overflow: 'hidden',
    zIndex: 1,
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
  insightText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    zIndex: 1,
  },
  adviceText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    zIndex: 1,
  },
  navigationIcons: {
    marginTop: 20,
    zIndex: 1,
  },
  exploreMoreText: {
    fontSize: 14,
    marginBottom: 12,
    textAlign: 'center',
  },
  iconRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginTop: 8,
  },
  navIconButton: {
    alignItems: 'center',
    gap: 8,
  },
  navIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  enhancedNavIcon: {
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  navIconText: {
    fontSize: 12,
    fontWeight: '500',
  },
  skillGapsContent: {
    flex: 1,
  },
  skillGapsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  skillGapsText: {
    fontSize: 14,
    lineHeight: 20,
  },
  searchCount: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  gradientContainer: { flex: 1 },
  upgradeCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  upgradeCard: {
    width: '100%',
    padding: 24,
    marginTop: 20,
  },
  upgradeTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
    zIndex: 1,
  },
  upgradeDescription: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
    zIndex: 1,
  },
  featureTable: {
    width: '100%',
    marginBottom: 24,
    zIndex: 1,
  },
  featureRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  featureNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  premiumFeatureIcon: {
    backgroundColor: 'rgba(124, 58, 237, 0.2)',
  },
  featureName: {
    fontSize: 16,
  },
  featureStatus: {
    fontSize: 14,
    fontWeight: '600',
  },
  upgradeButton: {
    marginBottom: 16,
    zIndex: 1,
  },
  promoPrice: {
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '600',
    zIndex: 1,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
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
  tooltipContainer: {
    alignItems: 'center',
    marginTop: -8,
    marginBottom: 16,
  },
  insightUsageText: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
  limitResetText: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
    fontStyle: 'italic',
  },
});