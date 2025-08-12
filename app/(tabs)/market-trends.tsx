import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  TouchableOpacity,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { 
  FadeInDown, 
  FadeInUp,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { TrendingUp, RefreshCw, ExternalLink, Lightbulb, Zap, Clock, TriangleAlert as BarChart4, Lock } from 'lucide-react-native';
import { router } from 'expo-router';

import { useThemeContext } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';
import { useProfile } from '@/hooks/useProfile';
import { useLevel } from '@/context/LevelContext';
import { supabase } from '@/lib/supabase';
import GlassCard from '@/components/ui/GlassCard';
import GradientButton from '@/components/ui/GradientButton';
import BackButton from '@/components/ui/BackButton';

const TREND_ICONS = {
  AI: Zap,
  Remote: Clock,
  Finance: BarChart4,
  Innovation: Lightbulb,
  Growth: TrendingUp,
  Default: TrendingUp,
};

export default function MarketTrendsScreen() {
  const { theme } = useThemeContext();
  const toast = useToast();
  const { profile, refreshProfile } = useProfile();
  const { level } = useLevel();
  const isPremium = level === 'premium' || level === 'pro';
  const [marketTrends, setMarketTrends] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [initialFetch, setInitialFetch] = useState(true);
  const trendsFetchedRef = useRef(false);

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

  const handleOpenLink = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) await Linking.openURL(url);
      else toast.showToast(`Cannot open URL: ${url}`, 'error');
    } catch {
      toast.showToast('Error opening link.', 'error');
    }
  };

  const handleRefreshTrends = async () => {
    setRefreshing(true);
    try {
      await refreshProfile();
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !session?.access_token) {
        throw new Error('Authentication required');
      }

      const apiUrl = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/fetch-market-trends`;

      const domainData = typeof profile.domain === 'string'
        ? { name: profile.domain, industry: profile.industry || 'Unknown' }
        : profile.domain;

      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ domain: domainData }),
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const json = await res.json();

      if (json?.articles?.length || json?.summary?.length) {
        const mappedTrends = json.articles.map((article, index) => ({
          title: article.title,
          url: article.url,
          summary: json.summary[index] || 'No summary available.',
          category: ['AI', 'Innovation', 'Remote', 'Growth', 'Finance'][index % 5],
        }));
        setMarketTrends(mappedTrends);
        setLastUpdated(new Date().toLocaleDateString());
        toast.showToast('Trends updated!', 'success');
      } else {
        throw new Error('No trend data returned');
      }
    } catch (err) {
      console.error('Fetch error:', err);
      toast.showToast('Failed to fetch market trends', 'error');
    } finally {
      setRefreshing(false);
      setInitialFetch(false);
    }
  };

  useEffect(() => {
    if (profile?.domain && !trendsFetchedRef.current) {
      trendsFetchedRef.current = true;
      handleRefreshTrends();
    }
  }, [profile?.domain]);

  const getCategories = () => {
    const categories = new Set<string>();
    marketTrends.forEach(t => t.category && categories.add(t.category));
    return Array.from(categories);
  };

  const getFilteredTrends = () => {
    const visible = isPremium ? marketTrends : marketTrends.slice(0, Math.ceil(marketTrends.length / 2));
    return selectedCategory ? visible.filter(t => t.category === selectedCategory) : visible;
  };

  const lockedTrends = !isPremium ? marketTrends.slice(Math.ceil(marketTrends.length / 2)) : [];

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

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.delay(100).duration(600)} style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Market Trends</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Latest insights curated for {profile?.domain?.name || profile?.domain || 'your field'}
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(200).duration(600)}>
          <GradientButton
            title={refreshing ? 'Refreshing...' : 'Refresh Trends'}
            onPress={handleRefreshTrends}
            loading={refreshing}
            icon={<RefreshCw color="white" size={18} />}
            style={[styles.refreshButton, styles.enhancedButton]}
            gradientColors={['#22D3EE', '#7C3AED']}
          />
        </Animated.View>

        {lastUpdated && (
          <Text style={[styles.lastUpdated, { color: theme.colors.textSecondary }]}>
            Last updated: {lastUpdated}
          </Text>
        )}

        {initialFetch ? (
          <Animated.View entering={FadeInUp.delay(200).duration(600)} style={styles.welcomeContainer}>
            <GlassCard style={[styles.welcomeCard, styles.enhancedCard]}>
              <LinearGradient
                colors={theme.isDark 
                  ? ['rgba(34, 211, 238, 0.1)', 'rgba(124, 58, 237, 0.05)']
                  : ['rgba(34, 211, 238, 0.05)', 'rgba(124, 58, 237, 0.02)']}
                style={styles.cardGradient}
              />
              <Animated.View style={sparkleStyle}>
                <TrendingUp color={theme.colors.gradientEnd} size={32} style={styles.welcomeIcon} />
              </Animated.View>
              <Text style={[styles.welcomeTitle, { color: theme.colors.textPrimary }]}>Welcome!</Text>
              <Text style={[styles.welcomeText, { color: theme.colors.textSecondary }]}>
                We're fetching the latest market insights for your field...
              </Text>
              <ActivityIndicator size="large" color={theme.colors.gradientEnd} style={styles.welcomeLoader} />
            </GlassCard>
          </Animated.View>
        ) : (
          <>
            {marketTrends.length > 0 && (
              <Animated.View entering={FadeInUp.delay(300).duration(600)}>
                <View style={styles.filterChips}>
                  <TouchableOpacity
                    style={[
                      styles.chip, 
                      selectedCategory === null && [
                        styles.activeChip,
                        { backgroundColor: theme.colors.gradientEnd }
                      ],
                      { backgroundColor: theme.isDark ? '#1F2937' : '#E5E7EB' }
                    ]}
                    onPress={() => setSelectedCategory(null)}
                  >
                    <Text style={[
                      styles.chipText, 
                      selectedCategory === null && styles.activeChipText,
                      { color: selectedCategory === null ? '#000' : theme.colors.textSecondary }
                    ]}>All</Text>
                  </TouchableOpacity>
                  {getCategories().map(cat => (
                    <TouchableOpacity
                      key={cat}
                      style={[
                        styles.chip, 
                        selectedCategory === cat && [
                          styles.activeChip,
                          { backgroundColor: theme.colors.gradientEnd }
                        ],
                        { backgroundColor: theme.isDark ? '#1F2937' : '#E5E7EB' }
                      ]}
                      onPress={() => setSelectedCategory(cat)}
                    >
                      <Text style={[
                        styles.chipText, 
                        selectedCategory === cat && styles.activeChipText,
                        { color: selectedCategory === cat ? '#000' : theme.colors.textSecondary }
                      ]}>{cat}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </Animated.View>
            )}

            {getFilteredTrends().map((trend, index) => {
              const Icon = TREND_ICONS[trend.category] || TREND_ICONS.Default;
              return (
                <Animated.View 
                  key={index} 
                  entering={FadeInUp.delay(200 + index * 100).duration(500)} 
                  style={styles.trendCardWrapper}
                >
                  <GlassCard style={styles.enhancedCard}>
                    <LinearGradient
                      colors={theme.isDark 
                        ? ['rgba(34, 211, 238, 0.1)', 'rgba(124, 58, 237, 0.05)']
                        : ['rgba(34, 211, 238, 0.05)', 'rgba(124, 58, 237, 0.02)']}
                      style={styles.cardGradient}
                    />
                    
                    <View style={styles.trendHeader}>
                      <Text style={[styles.trendTitle, { color: theme.colors.textPrimary }]}>
                        {trend.title}
                      </Text>
                      <LinearGradient 
                        colors={[theme.colors.gradientStart, theme.colors.gradientEnd]} 
                        style={[styles.iconCircle, styles.enhancedIcon]}
                      >
                        <Icon color="white" size={20} />
                      </LinearGradient>
                    </View>
                    <Text style={[styles.trendSummary, { color: theme.colors.textSecondary }]}>
                      {trend.summary}
                    </Text>
                    <TouchableOpacity 
                      style={[
                        styles.linkButton, 
                        styles.enhancedButton,
                        { backgroundColor: theme.isDark ? 'rgba(124, 58, 237, 0.1)' : 'rgba(124, 58, 237, 0.08)' }
                      ]} 
                      onPress={() => handleOpenLink(trend.url)}
                    >
                      <LinearGradient
                        colors={theme.isDark 
                          ? ['rgba(124, 58, 237, 0.2)', 'rgba(139, 92, 246, 0.1)']
                          : ['rgba(124, 58, 237, 0.1)', 'rgba(139, 92, 246, 0.05)']}
                        style={styles.buttonGradient}
                      />
                      <Text style={[styles.linkButtonText, { color: theme.colors.gradientEnd }]}>
                        Read More
                      </Text>
                      <ExternalLink size={16} color={theme.colors.gradientEnd} />
                    </TouchableOpacity>
                  </GlassCard>
                </Animated.View>
              );
            })}

            {lockedTrends.map((trend, index) => (
              <View key={`locked-${index}`} style={[styles.trendCardWrapper, { opacity: 0.4 }]}>
                <GlassCard>
                  <View style={styles.trendHeader}>
                    <Text style={[styles.trendTitle, { color: theme.colors.textPrimary }]}>
                      {trend.title}
                    </Text>
                    <Lock size={20} color={theme.colors.textSecondary} />
                  </View>
                  <Text style={[styles.trendSummary, { color: theme.colors.textSecondary }]}>
                    This content is available to premium users only.
                  </Text>
                </GlassCard>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1,
    position: 'relative',
  },
  headerGradient: { 
    position: 'absolute', 
    top: 0, 
    left: 0, 
    right: 0, 
    height: 180 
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
  scrollContent: { 
    paddingBottom: 100, 
    paddingHorizontal: 20, 
    paddingTop: 80 
  },
  header: { 
    marginBottom: 16 
  },
  title: { 
    fontSize: 32, 
    fontWeight: '700', 
    marginBottom: 8 
  },
  subtitle: { 
    fontSize: 16, 
    lineHeight: 24 
  },
  refreshButton: { 
    marginBottom: 8 
  },
  enhancedButton: {
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  lastUpdated: { 
    fontSize: 12, 
    fontStyle: 'italic', 
    textAlign: 'center', 
    marginBottom: 12 
  },
  filterChips: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    gap: 8, 
    marginBottom: 16 
  },
  chip: { 
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  activeChip: { 
    borderColor: 'transparent',
  },
  chipText: { 
    fontSize: 14 
  },
  activeChipText: { 
    fontWeight: '600' 
  },
  trendCardWrapper: { 
    marginBottom: 16 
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
  trendHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 12,
    zIndex: 1,
  },
  trendTitle: { 
    fontSize: 18, 
    fontWeight: '600', 
    flex: 1, 
    marginRight: 10 
  },
  iconCircle: { 
    width: 40, 
    height: 40, 
    borderRadius: 20, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  enhancedIcon: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  trendSummary: { 
    fontSize: 14, 
    lineHeight: 20, 
    marginBottom: 16,
    zIndex: 1,
  },
  linkButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    paddingVertical: 12, 
    paddingHorizontal: 16, 
    borderRadius: 12, 
    gap: 8,
    position: 'relative',
    overflow: 'hidden',
    zIndex: 1,
  },
  buttonGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 12,
  },
  linkButtonText: { 
    fontSize: 14, 
    fontWeight: '600',
    zIndex: 1,
  },
  upgradeContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  welcomeContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 32,
  },
  welcomeCard: {
    padding: 24,
    alignItems: 'center',
  },
  welcomeIcon: {
    marginBottom: 16,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
    zIndex: 1,
  },
  welcomeText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
    zIndex: 1,
  },
  welcomeLoader: {
    marginTop: 8,
  },
});