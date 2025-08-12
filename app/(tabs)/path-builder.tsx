import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Linking,
  ActivityIndicator,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Slider from '@react-native-community/slider';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeInDown,
  FadeInUp,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { Briefcase, Sparkles, Compass, Bookmark } from 'lucide-react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import GlassCard from '@/components/ui/GlassCard';
import GradientButton from '@/components/ui/GradientButton';
import BackButton from '@/components/ui/BackButton';
import UpgradePrompt from '@/components/ui/UpgradePrompt';

import { useThemeContext } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';
import { useProfile } from '@/hooks/useProfile';
import { useLevel } from '@/context/LevelContext';
import { supabase } from '@/lib/supabase';
const { width } = Dimensions.get('window');

const STORAGE_KEY = 'pathbuilder_suggestions';

// Maximum premium insights per day
const MAX_PREMIUM_INSIGHTS_PER_DAY = 10;

const TIMELINES = [
  { value: 6, label: '6 months' },
  { value: 12, label: '12 months' },
  { value: 24, label: '2 years' },
];

const LEARNING_STYLES = [
  { value: 'self-paced', label: 'Self-paced' },
  { value: 'mentorship', label: 'Mentorship' },
  { value: 'bootcamp', label: 'Bootcamp' },
  { value: 'academic', label: 'Academic' },
];

interface Suggestion {
  title: string;
  rationale?: string;
  resources?: { title: string; url: string }[];
}

export default function PathBuilderScreen() {
  const { theme } = useThemeContext();
  const toast = useToast();
  const { profile, saveProfile, refreshProfile } = useProfile();
  const { level } = useLevel();
  const insets = useSafeAreaInsets();
  const isPremium = level === 'premium' || level === 'pro';

  const [timeline, setTimeline] = useState(12);
  const [jobFlex, setJobFlex] = useState(false);
  const [fullStudy, setFullStudy] = useState(false);
  const [learnStyle, setLearnStyle] = useState('self-paced');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[] | null>(null);
  const [bookmarked, setBookmarked] = useState(false);
  const [premiumInsightsUsed, setPremiumInsightsUsed] = useState(0);

  const sparkle = useSharedValue(0);
  const pulse = useSharedValue(1);
  useEffect(() => {
    sparkle.value = withRepeat(withTiming(360, { duration: 8000 }), -1, false);
    pulse.value = withRepeat(withTiming(1.05, { duration: 3000 }), -1, true);
    
    // Load cached suggestions on mount
    loadCachedSuggestions();
  }, []);
  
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
  
  const sparkleStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${sparkle.value}deg` }],
  }));
  
  const pulseStyle   = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const getDomain = () => {
    if (!profile?.domain) return 'Not set';
    try {
      const d = typeof profile.domain === 'string'
        ? JSON.parse(profile.domain)
        : profile.domain;
      return d?.name || d;
    } catch {
      return String(profile.domain);
    }
  };

  const computedYears =
    Array.isArray(profile?.experiences) && profile.experiences.length > 0
      ? profile.experiences.reduce((sum, exp) => {
          const start = exp.startYear ?? new Date().getFullYear();
          const end   = exp.endYear   ?? new Date().getFullYear();
          return sum + Math.max(0, end - start);
        }, 0)
      : 1;

  const loadCachedSuggestions = async () => {
    try {
      const cached = await AsyncStorage.getItem(STORAGE_KEY);
      if (cached) {
        setSuggestions(JSON.parse(cached));
      }
    } catch (err) {
      console.error('❌ Failed to load cached suggestions:', err);
    }
  };

  const saveSuggestionsToCache = async (data: Suggestion[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      console.error('❌ Failed to save suggestions to cache:', err);
    }
  };

  const generateSuggestions = async () => {
    if (!profile) {
      toast.showToast('Complete your profile first', 'warning');
      return;
    }
    
    // Check if premium insights limit is reached
    if (premiumInsightsUsed >= MAX_PREMIUM_INSIGHTS_PER_DAY) {
      toast.showToast('You have used all 10 premium sessions for today.', 'warning');
      return;
    }
    
    setLoading(true);

    try {
      const {
        data: { session },
        error: sessErr,
      } = await supabase.auth.getSession();
      if (sessErr || !session?.access_token) throw new Error('Auth required');

      const payload = {
        profile: {
          domain: typeof profile.domain === 'string'
            ? JSON.parse(profile.domain)
            : profile.domain,
          skills: Array.isArray(profile.skills)
            ? profile.skills.map((s) => s.skill)
            : [],
          experienceYears: Math.max(1, computedYears),
          personalityTraits: profile.personalityTraits || [],
          careerAspirations: profile.careerAspirations || '',
          city: profile.city,
          country: profile.country,
          degreeType: profile.degreeType,
          fieldOfStudy: profile.fieldOfStudy,
        },
        goal: 'career-change',
        timelineMonths: timeline,
        preferences: { jobFlex, fullStudy, learnStyle },
      };

      console.log('▶️ [PathBuilder] Sending payload:', JSON.stringify(payload, null, 2));

      const res = await fetch(
        `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/path-builder-navigator`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        }
      );
      
      // Handle daily limit error gracefully
      if (res.status === 429) {
        console.warn('⛔ Premium daily limit reached');
        toast.showToast("You've hit your daily limit of 10 premium insight requests. Try again tomorrow.", 'warning');
        return;
      }
      
      if (!res.ok) {
        const errText = await res.text();
        console.error(`✖ HTTP ${res.status}:`, errText);
        throw new Error(`HTTP ${res.status}`);
      }

      const json = await res.json();
      console.log('✅ [PathBuilder] Response:', JSON.stringify(json, null, 2));

      const results = Array.isArray(json.suggestions) ? json.suggestions : [];
      setSuggestions(results);
      await saveSuggestionsToCache(results);
      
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
      
    } catch (err) {
      console.error('❌ [PathBuilder] Error:', err);
      toast.showToast('Failed to load suggestions', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleBookmark = () => {
    setBookmarked((b) => !b);
    toast.showToast(bookmarked ? 'Removed bookmark' : 'Bookmarked', 'success');
  };

  if (!isPremium) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <LinearGradient
          colors={[theme.colors.gradientStart, 'transparent']}
          style={styles.headerGradient}
        />
        <BackButton />
        <View style={styles.upgradeContainer}>
          <UpgradePrompt
            requiredLevel="premium"
            title="Unlock PathBuilder"
            description="Upgrade to Premium for AI-driven role suggestions."
          />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <LinearGradient
        colors={[theme.colors.gradientStart, 'transparent']}
        style={styles.headerGradient}
      />
      <Animated.View style={[styles.floating, styles.f1, pulseStyle]} />
      <Animated.View style={[styles.floating, styles.f2, sparkleStyle]} />
      <BackButton />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{
          paddingTop: 60,
          paddingHorizontal: 20,
          paddingBottom: Math.max(140, insets.bottom + 100),
        }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.delay(100).duration(600)} style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.textPrimary, textAlign: 'left' }]}>
            🚀 Path Builder
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary, textAlign: 'left' }]}>
            Discover roles you're perfectly matched for
          </Text>
        </Animated.View>

        {/* PROFILE SUMMARY */}
        <Animated.View entering={FadeInUp.delay(200).duration(600)} style={styles.section}>
          <GlassCard style={styles.card}>
            <LinearGradient
              colors={
                theme.isDark
                  ? ['rgba(34,211,238,0.1)', 'rgba(124,58,237,0.05)']
                  : ['rgba(34,211,238,0.05)', 'rgba(124,58,237,0.02)']
              }
              style={styles.cardBg}
            />
            <View style={styles.profileHeader}>
              <Briefcase color={theme.colors.gradientEnd} size={24} />
              <Text style={[styles.profileTitle, { color: theme.colors.textPrimary }]}>
                Your Profile Summary
              </Text>
            </View>
            <View style={styles.profileGrid}>
              {/** Domain **/}
              <View style={styles.pItem}>
                <Text style={[styles.pLabel, { color: theme.colors.textSecondary }]}>Domain</Text>
                <Text style={[styles.pValue, { color: theme.colors.textPrimary }]}>
                  {getDomain()}
                </Text>
              </View>
              {/** Experience **/}
              <View style={styles.pItem}>
                <Text style={[styles.pLabel, { color: theme.colors.textSecondary }]}>Experience</Text>
                <Text style={[styles.pValue, { color: theme.colors.textPrimary }]}>
                  {computedYears} years
                </Text>
              </View>
              {/** Top Skills **/}
              <View style={styles.pItem}>
                <Text style={[styles.pLabel, { color: theme.colors.textSecondary }]}>Top Skills</Text>
                <Text style={[styles.pValue, { color: theme.colors.textPrimary }]}>
                  {((profile?.skills || []).slice(0,3).map(s=>s.skill).join(', ')) || 'None'}
                </Text>
              </View>
              {/** Traits **/}
              <View style={styles.pItem}>
                <Text style={[styles.pLabel, { color: theme.colors.textSecondary }]}>Traits</Text>
                <Text style={[styles.pValue, { color: theme.colors.textPrimary }]}>
                  {(profile?.personalityTraits || []).join(', ') || 'None'}
                </Text>
              </View>
              {/** Aspirations **/}
              <View style={styles.pItem}>
                <Text style={[styles.pLabel, { color: theme.colors.textSecondary }]}>Aspirations</Text>
                <Text style={[styles.pValue, { color: theme.colors.textPrimary }]}>
                  {profile?.careerAspirations || '–'}
                </Text>
              </View>
              {/** Location **/}
              <View style={styles.pItem}>
                <Text style={[styles.pLabel, { color: theme.colors.textSecondary }]}>Location</Text>
                <Text style={[styles.pValue, { color: theme.colors.textPrimary }]}>
                  {profile?.city || '–'}, {profile?.country || '–'}
                </Text>
              </View>
              {/* Education */}
<View style={styles.pItem}>
  <Text style={[styles.pLabel, { color: theme.colors.textSecondary }]}>
    Education
  </Text>
  <Text style={[styles.pValue, { color: theme.colors.textPrimary }]}>
    {profile?.degreeType?.replace('_', ' ') || '–'} in {profile?.fieldOfStudy || '–'}
  </Text>
</View>
            </View>
            <View style={styles.editWrapper}>
              <GradientButton
                title="Edit Profile"
                onPress={() => router.push('/edit-profile')}
                style={styles.updateBtn}
              />
            </View>
          </GlassCard>
        </Animated.View>

        {/* CENTERED GENERATE BUTTON */}
        <Animated.View entering={FadeInUp.delay(300).duration(600)} style={styles.generateWrapper}>
          <GradientButton
            title={loading ? 'Loading…' : 'Get Role Suggestions'}
            onPress={generateSuggestions}
            loading={loading}
            icon={<Sparkles color="white" size={20} />}
            style={styles.generateBtn}
            disabled={loading || premiumInsightsUsed >= MAX_PREMIUM_INSIGHTS_PER_DAY}
          />
          
          {/* Premium insights usage indicator */}
          <Text style={[styles.insightUsageText, { color: theme.colors.textSecondary }]}>
            You have used {premiumInsightsUsed} of {MAX_PREMIUM_INSIGHTS_PER_DAY} premium insights today.
          </Text>
          
          {/* Limit reset reminder */}
          <Text style={[styles.limitResetText, { color: theme.colors.textMuted }]}>
            Limit resets at midnight. Premium users receive 10 insights per day.
          </Text>
        </Animated.View>

        {/* SUGGESTIONS */}
        <Animated.View entering={FadeInUp.delay(400).duration(600)} style={styles.section}>
          {loading && <ActivityIndicator size="large" color={theme.colors.gradientEnd} />}
          {!loading && suggestions?.length === 0 && (
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              No suggestions found.
            </Text>
          )}
          {!loading &&
            suggestions?.map((s, i) => (
              <GlassCard
                key={i}
                style={[styles.suggestionCard, { backgroundColor: theme.colors.card }]}
              >
                <View style={styles.suggHeader}>
                  <Compass color={theme.colors.gradientEnd} size={20} />
                  <Text style={[styles.suggTitle, { color: theme.colors.textPrimary }]}>
                    {s.title}
                  </Text>
                  <TouchableOpacity onPress={handleBookmark} style={styles.bookmarkBtn}>
                    <Bookmark
                      size={18}
                      color={bookmarked ? '#fff' : theme.colors.textSecondary}
                    />
                  </TouchableOpacity>
                </View>
                {!!s.rationale && (
                  <Text style={[styles.rationale, { color: theme.colors.textSecondary }]}>
                    {s.rationale}
                  </Text>
                )}
                {Array.isArray(s.resources) && s.resources.length > 0 && (
                  <View style={styles.resList}>
                    {s.resources.map((r, idx) => (
                      <TouchableOpacity key={idx} onPress={() => Linking.openURL(r.url)}>
                        <Text style={[styles.resLink, { color: theme.colors.gradientEnd }]}>
                          • {r.title}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </GlassCard>
            ))}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, position: 'relative' },
  headerGradient: { position: 'absolute', top: 0, left: 0, right: 0, height: 180 },
  floating: { position: 'absolute', borderRadius: 100, opacity: 0.05 },
  f1: { width: 120, height: 120, top: 150, right: -30 },
  f2: { width: 80, height: 80, bottom: 300, left: -20 },
  scrollView: { flex: 1 },
  header: { marginBottom: 24 },
  title: { fontSize: 32, fontWeight: '700', marginBottom: 8, textAlign: 'left' },
  subtitle: { fontSize: 16, lineHeight: 24, textAlign: 'left' },
  section: { marginBottom: 24 },
  card: { overflow: 'hidden', borderRadius: 16, marginHorizontal: 20 },
  cardBg: { ...StyleSheet.absoluteFillObject, borderRadius: 16 },
  profileHeader: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  profileTitle: { fontSize: 18, fontWeight: '600', marginLeft: 8 },
  profileGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: 16 },
  pItem: { width: '50%', marginBottom: 12 },
  pLabel: { fontSize: 14, marginBottom: 4 },
  pValue: { fontSize: 15, fontWeight: '500' },
  editWrapper: { alignItems: 'center', marginBottom: 16 },
  updateBtn: { width: width * 0.6 },
  generateWrapper: { alignItems: 'center', marginVertical: 16 },
  generateBtn: { width: width * 0.8 },
  emptyText: { textAlign: 'center', marginTop: 20, fontSize: 16 },
  suggestionCard: { borderRadius: 12, padding: 16, marginHorizontal: 20, marginBottom: 16 },
  suggHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  suggTitle: { fontSize: 18, fontWeight: '600', marginLeft: 8, flex: 1 },
  bookmarkBtn: { padding: 6 },
  rationale: { fontSize: 14, lineHeight: 20, marginBottom: 8 },
  resList: { marginTop: 8 },
  resLink: { fontSize: 14, marginBottom: 4 },
  upgradeContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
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