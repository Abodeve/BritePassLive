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
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Animated, {
  FadeInDown,
  FadeInUp,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import {
  Briefcase,
  Compass,
  Bookmark,
  CircleCheck as CheckCircle,
  BookOpen,
  ArrowRight,
  Target,
} from 'lucide-react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import GlassCard from '@/components/ui/GlassCard';
import GradientButton from '@/components/ui/GradientButton';
import BackButton from '@/components/ui/BackButton';
import UpgradePrompt from '@/components/ui/UpgradePrompt';
import Dropdown from '@/components/ui/Dropdown';

import { useThemeContext } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';
import { useProfile } from '@/hooks/useProfile';
import { useLevel } from '@/context/LevelContext';
import { supabase } from '@/lib/supabase';
import { getAllIndustries, getIndustryDomains } from '@/lib/skills';

const { width } = Dimensions.get('window');
const STORAGE_KEY = 'pathfinder_suggestions';

// Maximum premium insights per day
const MAX_PREMIUM_INSIGHTS_PER_DAY = 10;

interface CareerRole {
  title: string;
  rationale: string;
  matchingSkills: string[];
  missingSkills: string[];
  resources: { title: string; url: string }[];
}

export default function PathFinderScreen() {
  const { theme } = useThemeContext();
  const toast = useToast();
  const { profile, saveProfile, refreshProfile } = useProfile();
  const { level } = useLevel();
  const insets = useSafeAreaInsets();
  const isPremium = level === 'premium' || level === 'pro';

  const [targetIndustry, setTargetIndustry] = useState('');
  const [targetDomain, setTargetDomain] = useState('');
  const [domainOptions, setDomainOptions] = useState<{ label: string; value: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [roles, setRoles] = useState<CareerRole[] | null>(null);
  const [bookmarkedRoles, setBookmarkedRoles] = useState<Set<string>>(new Set());
  const [premiumInsightsUsed, setPremiumInsightsUsed] = useState(0);

  // Animations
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
  
  const sparkleStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${sparkle.value}deg` }] }));
  const pulseStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));

  // Industry/domain options
  const industryOptions = getAllIndustries().map((industry) => ({ label: industry, value: industry }));

  useEffect(() => {
    if (targetIndustry) {
      const domains = getIndustryDomains(targetIndustry);
      setDomainOptions(domains.map((d) => ({ label: d.name, value: d.name })));
      setTargetDomain('');
    } else {
      setDomainOptions([]);
      setTargetDomain('');
    }
  }, [targetIndustry]);

  const loadCachedSuggestions = async () => {
    try {
      const cached = await AsyncStorage.getItem(STORAGE_KEY);
      if (cached) {
        setRoles(JSON.parse(cached));
      }
    } catch (err) {
      console.error('❌ Failed to load cached suggestions:', err);
    }
  };

  const saveSuggestionsToCache = async (data: CareerRole[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      console.error('❌ Failed to save suggestions to cache:', err);
    }
  };

  // Profile helpers
  const getDomainName = () => {
    if (!profile?.domain) return 'Not set';
    try {
      const d = typeof profile.domain === 'string' ? JSON.parse(profile.domain) : profile.domain;
      return d?.name || d;
    } catch {
      return String(profile.domain);
    }
  };

  const getTotalExperience = () => {
    if (!profile?.experiences || !Array.isArray(profile.experiences)) return 0;
    return profile.experiences.reduce((sum, exp) => {
      const start = exp.startYear || 0;
      const end = exp.endYear || new Date().getFullYear();
      return sum + Math.max(0, end - start);
    }, 0);
  };

  const getTopSkills = (count = 3) => {
    if (!profile?.skills || !Array.isArray(profile.skills)) return [];
    return profile.skills.slice(0, count).map((s) => s.skill);
  };

  const toggleBookmark = (title: string) => {
    setBookmarkedRoles((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(title)) {
        newSet.delete(title);
        toast.showToast(`Removed ${title} from bookmarks`, 'info');
      } else {
        newSet.add(title);
        toast.showToast(`Bookmarked ${title}`, 'success');
      }
      return newSet;
    });
  };

  const handleGenerateRoles = async () => {
    if (!targetIndustry || !targetDomain) {
      return toast.showToast('Please select both industry and domain', 'warning');
    }
    
    // Check if premium insights limit is reached
    if (premiumInsightsUsed >= MAX_PREMIUM_INSIGHTS_PER_DAY) {
      toast.showToast('You have used all 10 premium sessions for today.', 'warning');
      return;
    }
    
    setLoading(true);

    try {
      // 1) Grab Supabase session
      const {
        data: { session },
        error: sessErr,
      } = await supabase.auth.getSession();
      if (sessErr || !session) throw new Error('Authentication required');

      // 2) Build your payload
      const payload = {
        profile: {
          domain: profile?.domain || 'Software Development',
          skills: profile?.skills?.map((s) => s.skill) || [],
          experienceYears: getTotalExperience() || 1,
          personalityTraits: profile?.personalityTraits || [],
          careerAspirations: profile?.careerAspirations || '',
          city: profile?.city || '',
          country: profile?.country || '',
          degreeType: profile?.degreeType || '',
          fieldOfStudy: profile?.fieldOfStudy || '',
        },
        targetIndustry,
        targetDomain,
      };
      console.log('▶️ [PathFinder] Payload:', payload);

      // 3) POST to the correct function slug
      const apiUrl = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/career-switch`;
      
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
      
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

      // 4) Parse & log entire JSON
      const data = await res.json();
      console.log('✅ [PathFinder] Response:', data);

      // 5) Process the response data
      let results: CareerRole[] = [];
      if (data.suggestions && Array.isArray(data.suggestions)) {
        results = data.suggestions;
      } else if (data.transferableRoles || data.stretchRoles) {
        // Handle the career-switch function response format
        results = [
          ...(data.transferableRoles || []).map(role => ({
            title: role.title,
            rationale: role.rationale || `This role matches your experience in ${getDomainName()}.`,
            matchingSkills: role.matchedSkills || [],
            missingSkills: role.requiredSkills || [],
            resources: role.resources || []
          })),
          ...(data.stretchRoles || []).map(role => ({
            title: role.title,
            rationale: role.rationale || `This role requires some additional skills but aligns with your background.`,
            matchingSkills: role.matchedSkills || [],
            missingSkills: role.requiredSkills || [],
            resources: role.resources || []
          }))
        ];
      }
      
      if (results.length > 0) {
        setRoles(results);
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
      } else {
        toast.showToast('No suitable roles found', 'info');
      }
    } catch (error) {
      console.error('❌ [PathFinder] Error:', error);
      toast.showToast('Failed to fetch career insights', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenResource = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) await Linking.openURL(url);
      else toast.showToast(`Cannot open URL: ${url}`, 'error');
    } catch {
      toast.showToast('Error opening link', 'error');
    }
  };

  if (!isPremium) {
    return (
      <View style={[localStyles.container, { backgroundColor: theme.colors.background }]}>       
        <LinearGradient
          colors={[theme.colors.gradientStart, 'transparent']}
          style={localStyles.headerGradient}
        />
        <BackButton />
        <View style={localStyles.upgradeContainer}>
          <UpgradePrompt
            requiredLevel="premium"
            title="Unlock Path Finder"
            description="Discover new career frontiers, powered by AI."            
          />
        </View>
      </View>
    );
  }

  return (
    <View style={[localStyles.container, { backgroundColor: theme.colors.background }]}>      
      <LinearGradient
        colors={[theme.colors.gradientStart, 'transparent']}
        style={localStyles.headerGradient}
      />
      <Animated.View
        style={[localStyles.floating, localStyles.f1, pulseStyle, { backgroundColor: theme.isDark ? '#F59E0B' : 'rgba(245, 158, 11, 0.2)' }]}        
      />
      <Animated.View
        style={[
          localStyles.floating,
          localStyles.f2,
          sparkleStyle,
          { backgroundColor: theme.isDark ? '#10B981' : 'rgba(16, 185, 129, 0.2)' },
        ]}
      />
      <BackButton />

      <ScrollView
        style={localStyles.scrollView}
        contentContainerStyle={{
          paddingTop: 60,
          paddingHorizontal: 20,
          paddingBottom: Math.max(140, insets.bottom + 100),
        }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.delay(100).duration(600)} style={localStyles.header}>
          <Text style={[localStyles.title, { color: theme.colors.textPrimary }]}>🧭 Path Finder</Text>
          <Text style={[localStyles.subtitle, { color: theme.colors.textSecondary }]}>Explore career opportunities in new industries</Text>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(200).duration(600)} style={localStyles.section}>
          <GlassCard style={localStyles.card}>
            <LinearGradient
              colors={
                theme.isDark
                  ? ['rgba(245, 158, 11, 0.1)', 'rgba(217, 119, 6, 0.05)']
                  : ['rgba(245, 158, 11, 0.05)', 'rgba(217, 119, 6, 0.02)']
              }
              style={localStyles.cardBg}
            />
            <View style={localStyles.profileHeader}>
              <Briefcase color="#F59E0B" size={24} />
              <Text style={[localStyles.profileTitle, { color: theme.colors.textPrimary }]}>Your Profile Summary</Text>
            </View>
            <View style={localStyles.profileGrid}>
              {/* Domain */}
              <View style={localStyles.pItem}>
                <Text style={[localStyles.pLabel, { color: theme.colors.textSecondary }]}>Current Domain</Text>
                <Text style={[localStyles.pValue, { color: theme.colors.textPrimary }]}>{getDomainName()}</Text>
              </View>
              {/* Experience */}
              <View style={localStyles.pItem}>
                <Text style={[localStyles.pLabel, { color: theme.colors.textSecondary }]}>Experience</Text>
                <Text style={[localStyles.pValue, { color: theme.colors.textPrimary }]}>{getTotalExperience()} years</Text>
              </View>
              {/* Top Skills */}
              <View style={localStyles.pItem}>
                <Text style={[localStyles.pLabel, { color: theme.colors.textSecondary }]}>Top Skills</Text>
                <Text style={[localStyles.pValue, { color: theme.colors.textPrimary }]}>{getTopSkills().join(', ') || 'None set'}</Text>
              </View>
              {/* Personality */}
              <View style={localStyles.pItem}>
                <Text style={[localStyles.pLabel, { color: theme.colors.textSecondary }]}>Personality</Text>
                <Text style={[localStyles.pValue, { color: theme.colors.textPrimary }]}>{(profile?.personalityTraits || []).slice(0, 3).join(', ') || 'None set'}</Text>
              </View>
            </View>
            <View style={localStyles.editWrapper}>
              <GradientButton
                title="Edit Profile"
                onPress={() => router.push('/edit-profile')}
                style={localStyles.updateBtn}
                gradientColors={[ '#F59E0B', '#D97706' ]}
              />
            </View>
          </GlassCard>
        </Animated.View>

        {/* Target selection */}
        <Animated.View entering={FadeInUp.delay(300).duration(600)} style={localStyles.section}>
          <GlassCard style={localStyles.card}>
            <LinearGradient
              colors={
                theme.isDark
                  ? ['rgba(16, 185, 129, 0.1)', 'rgba(5, 150, 105, 0.05)']
                  : ['rgba(16, 185, 129, 0.05)', 'rgba(5, 150, 105, 0.02)']
              }
              style={localStyles.cardBg}
            />
            <View style={localStyles.targetHeader}>
              <Target color="#10B981" size={24} />
              <Text style={[localStyles.targetTitle, { color: theme.colors.textPrimary }]}>Target Industry & Domain</Text>
            </View>
            <View style={localStyles.dropdownContainer}>
              <Dropdown
                label="Target Industry"
                value={targetIndustry}
                options={industryOptions}
                onChange={setTargetIndustry}
                placeholder="Select an industry"
                searchable
              />
              <Dropdown
                label="Target Domain"
                value={targetDomain}
                options={domainOptions}
                onChange={setTargetDomain}
                placeholder={targetIndustry ? 'Select a domain' : 'Select an industry first'}
                disabled={!targetIndustry}
                searchable
              />
            </View>
            <View style={localStyles.buttonContainer}>
              <GradientButton
                onPress={handleGenerateRoles}
                loading={loading}
                disabled={loading || !targetIndustry || !targetDomain || premiumInsightsUsed >= MAX_PREMIUM_INSIGHTS_PER_DAY}
                style={localStyles.findBtn}
                icon={<Compass color="white" size={20} />}
                title={loading ? "Analyzing…" : "Find Career Matches"}
                gradientColors={['#10B981', '#059669']}
              />
              
              {/* Premium insights usage indicator */}
              <Text style={[localStyles.insightUsageText, { color: theme.colors.textSecondary }]}>
                You have used {premiumInsightsUsed} of {MAX_PREMIUM_INSIGHTS_PER_DAY} premium insights today.
              </Text>
              
              {/* Limit reset reminder */}
              <Text style={[localStyles.limitResetText, { color: theme.colors.textMuted }]}>
                Limit resets at midnight. Premium users receive 10 insights per day.
              </Text>
            </View>
          </GlassCard>
        </Animated.View>

        {/* Results & loading states (identical styling) */}
        {loading && (
          <View style={localStyles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.gradientEnd} />
            <Text style={[localStyles.loadingText, { color: theme.colors.textSecondary }]}>
              Analyzing career possibilities...
            </Text>
          </View>
        )}

        {!loading && roles && roles.length === 0 && (
          <Animated.View entering={FadeInUp.delay(400).duration(600)} style={localStyles.emptyContainer}>
            <GlassCard style={localStyles.emptyCard}>
              <Compass color={theme.colors.textSecondary} size={48} style={localStyles.emptyIcon} />
              <Text style={[localStyles.emptyTitle, { color: theme.colors.textPrimary }]}>No Matches Found</Text>
              <Text style={[localStyles.emptyText, { color: theme.colors.textSecondary }]}>Try different industry or domain.</Text>
            </GlassCard>
          </Animated.View>
        )}

        {!loading && roles && roles.length > 0 && (
          <Animated.View entering={FadeInUp.delay(400).duration(600)} style={localStyles.resultsSection}>
            <Text style={[localStyles.resultsTitle, { color: theme.colors.textPrimary }]}>Career Opportunities</Text>
            {roles.map((role, idx) => (
              <Animated.View
                key={idx}
                entering={FadeInUp.delay(500 + idx * 100).duration(400)}
                style={localStyles.roleCardWrapper}
              >
                <GlassCard style={localStyles.roleCard}>
                  <LinearGradient
                    colors={
                      theme.isDark
                        ? ['rgba(16, 185, 129, 0.1)', 'rgba(5, 150, 105, 0.05)']
                        : ['rgba(16, 185, 129, 0.05)', 'rgba(5, 150, 105, 0.02)']
                    }
                    style={localStyles.cardBg}
                  />
                  <View style={localStyles.roleHeader}>
                    <Text style={[localStyles.roleTitle, { color: theme.colors.textPrimary }]}>{role.title}</Text>
                    <TouchableOpacity style={localStyles.bookmarkButton} onPress={() => toggleBookmark(role.title)}>
                      <Bookmark size={20} color={bookmarkedRoles.has(role.title) ? theme.colors.gradientEnd : theme.colors.textSecondary} />
                    </TouchableOpacity>
                  </View>
                  <Text style={[localStyles.roleRationale, { color: theme.colors.textSecondary }]}>{role.rationale}</Text>
                  
                  {/* Resources section */}
                  {role.resources && role.resources.length > 0 && (
                    <View style={localStyles.resourcesSection}>
                      <Text style={[localStyles.resourcesTitle, { color: theme.colors.textPrimary }]}>Learning Resources</Text>
                      {role.resources.map((resource, resourceIdx) => (
                        <TouchableOpacity
                          key={resourceIdx}
                          style={[localStyles.resourceItem, { borderColor: theme.colors.border }]}
                          onPress={() => handleOpenResource(resource.url)}
                        >
                          <BookOpen size={16} color={theme.colors.gradientEnd} />
                          <Text style={[localStyles.resourceTitle, { color: theme.colors.textPrimary }]}>{resource.title}</Text>
                          <ArrowRight size={16} color={theme.colors.textSecondary} />
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </GlassCard>
              </Animated.View>
            ))}
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}

const localStyles = StyleSheet.create({
  container: { flex: 1, position: 'relative' },
  headerGradient: { position: 'absolute', top: 0, left: 0, right: 0, height: 180 },
  floating: { position: 'absolute', borderRadius: 100, opacity: 0.05 },
  f1: { width: 120, height: 120, top: 150, right: -30 },
  f2: { width: 80, height: 80, bottom: 300, left: -20 },
  scrollView: { flex: 1 },
  header: { marginBottom: 24 },
  title: { fontSize: 32, fontWeight: '700', marginBottom: 8 },
  subtitle: { fontSize: 16, lineHeight: 24 },
  section: { marginBottom: 24 },
  card: { overflow: 'hidden', borderRadius: 16 },
  cardBg: { ...StyleSheet.absoluteFillObject, borderRadius: 16 },
  profileHeader: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  profileTitle: { fontSize: 18, fontWeight: '600', marginLeft: 8 },
  profileGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: 16, paddingTop: 0 },
  pItem: { width: '50%', marginBottom: 12 },
  pLabel: { fontSize: 14, marginBottom: 4 },
  pValue: { fontSize: 15, fontWeight: '500' },
  editWrapper: { alignItems: 'center', marginBottom: 16 },
  updateBtn: { width: '60%' },
  targetHeader: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  targetTitle: { fontSize: 18, fontWeight: '600', marginLeft: 8 },
  dropdownContainer: { paddingHorizontal: 16 },
  buttonContainer: { 
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
  },
  findBtn: { 
    width: '80%',
  },
  findBtnContent: {
    justifyContent: 'center',
  },
  loadingContainer: { alignItems: 'center', justifyContent: 'center', padding: 40 },
  loadingText: { marginTop: 16, fontSize: 16 },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', padding: 20 },
  emptyCard: { padding: 24, alignItems: 'center' },
  emptyIcon: { marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', marginBottom: 8, textAlign: 'center' },
  emptyText: { fontSize: 16, textAlign: 'center', lineHeight: 24 },
  resultsSection: { marginBottom: 24 },
  resultsTitle: { fontSize: 22, fontWeight: '700', marginBottom: 16 },
  roleCardWrapper: { marginBottom: 16 },
  roleCard: { padding: 16 },
  roleHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  roleTitle: { fontSize: 20, fontWeight: '700', flex: 1 },
  bookmarkButton: { padding: 4 },
  roleRationale: { fontSize: 16, lineHeight: 24, marginBottom: 16 },
  resourcesSection: { marginTop: 16 },
  resourcesTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
  resourceItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 12, 
    borderWidth: 1, 
    borderRadius: 8, 
    marginBottom: 8 
  },
  resourceTitle: { flex: 1, marginLeft: 8, fontSize: 14 },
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