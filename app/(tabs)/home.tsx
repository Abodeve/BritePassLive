import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeInDown,
  FadeInUp,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import {
  User,
  Target,
  Sparkles,
  GraduationCap,
  Compass,
  TrendingUp,
  Code,
  Crown,
  Search,
} from 'lucide-react-native';

import { useThemeContext } from '@/context/ThemeContext';
import { useProfile } from '@/hooks/useProfile';
import { useLevel } from '@/context/LevelContext';
import { supabase } from '@/lib/supabase';
import Logo from '@/assets/images/logo.png';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

const NAVIGATION_TILES = [
  {
    id: 'profile',
    title: 'Profile',
    description: 'Update your skills and experience',
    icon: User,
    route: '/(tabs)',
    bgImage: 'https://images.pexels.com/photos/3184405/pexels-photo-3184405.jpeg',
    color: '#22D3EE',
  },
  {
    id: 'market-worth',
    title: 'Market Worth',
    description: 'See what your skills are worth today',
    icon: Target,
    route: '/(tabs)/value',
    bgImage: 'https://images.pexels.com/photos/7567444/pexels-photo-7567444.jpeg',
    color: '#F59E0B',
  },
   {
    id: 'path-builder',
    title: 'Path Builder',
    description: 'Plan your next career move',
    icon: Sparkles,
    route: '/(tabs)/path-builder',
    bgImage: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg',
    color: '#EC4899',
    premium: true,
  },
  {
    id: 'courses',
    title: 'Courses',
    description: 'Upskill with tailored learning',
    icon: GraduationCap,
    route: '/(tabs)/courses',
    bgImage: 'https://images.pexels.com/photos/4145153/pexels-photo-4145153.jpeg',
    color: '#10B981',
    premium: true,
  },
   {
    id: 'pathfinder',
    title: 'Path Finder',
    description: 'Discover roles that suit you',
    icon: Compass,
    route: '/(tabs)/pathfinder',
    bgImage: 'https://images.pexels.com/photos/3184338/pexels-photo-3184338.jpeg',
    color: '#6366F1',
    premium: true,
  },
   {
    id: 'market-trends',
    title: 'Market Trends',
    description: 'Track insights in your industry',
    icon: TrendingUp,
    route: '/(tabs)/market-trends',
    bgImage: 'https://images.pexels.com/photos/7567555/pexels-photo-7567555.jpeg',
    color: '#EF4444',
  },
  {
    id: 'skills',
    title: 'Skill Map',
    description: 'Visualise your strengths and gaps',
    icon: Code,
    route: '/(tabs)/skills',
    bgImage: 'https://images.pexels.com/photos/3183150/pexels-photo-3183150.jpeg',
    color: '#EC4899',
    premium: true,
  },
  {
    id: 'discovery',
    title: 'Discovery',
    description: 'Find your career archetype',
    icon: Search,
    route: '/discovery',
    bgImage: 'https://images.pexels.com/photos/3184339/pexels-photo-3184339.jpeg',
    color: '#8B5CF6',
  }
];

export default function HomeScreen() {
  const { theme } = useThemeContext();
  const { profile, loading } = useProfile();
  const { level } = useLevel();
  const [userId, setUserId] = useState<string | null>(null);
  const isPremium = level === 'premium' || level === 'pro';

  // Animation values
  const sparkle = useSharedValue(0);
  const pulse = useSharedValue(1);

  useEffect(() => {
    sparkle.value = withRepeat(withTiming(360, { duration: 8000 }), -1, false);
    pulse.value = withRepeat(withTiming(1.05, { duration: 3000 }), -1, true);
    
    const fetchUserId = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
      }
    };
    
    fetchUserId();
  }, []);

  const sparkleStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${sparkle.value}deg` }],
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const handleNavigate = (route: string) => {
    router.push(route);
  };

  const avatarSource = profile?.avatarUrl
    ? { uri: `${profile.avatarUrl}?t=${Date.now()}` }
    : Logo;

  const getDomainName = () => {
    try {
      if (!profile?.domain) return 'Professional';
      const parsed = typeof profile.domain === 'string' ? JSON.parse(profile.domain) : profile.domain;
      return parsed?.name || parsed || 'Professional';
    } catch {
      return profile?.domain || 'Professional';
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Background Gradient */}
      <LinearGradient
        colors={theme.isDark 
          ? ['rgba(124, 58, 237, 0.2)', 'rgba(34, 211, 238, 0.1)', 'transparent']
          : ['rgba(124, 58, 237, 0.1)', 'rgba(34, 211, 238, 0.05)', 'transparent']}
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

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* User Header Section */}
        <Animated.View 
          entering={FadeInDown.delay(100).duration(600)}
          style={styles.userHeader}
        >
          <View style={styles.userInfoContainer}>
            <View style={styles.avatarContainer}>
              <LinearGradient
                colors={[theme.colors.gradientStart, theme.colors.gradientEnd]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.avatarGradient}
              >
                <Image 
                  source={avatarSource}
                  style={styles.avatar}
                  resizeMode="cover"
                />
              </LinearGradient>
              <Animated.View style={[styles.avatarGlow, pulseStyle, { 
                backgroundColor: theme.isDark 
                  ? 'rgba(124, 58, 237, 0.2)' 
                  : 'rgba(124, 58, 237, 0.1)' 
              }]} />
            </View>
            
            <View style={styles.userTextContainer}>
              <Text style={[styles.greeting, { color: theme.colors.textPrimary }]}>
                Welcome back,
              </Text>
              <Text style={[styles.userName, { color: theme.colors.textPrimary }]}>
                {profile?.firstName || 'User'}!
              </Text>
              
              <View style={styles.userInfoRow}>
                <Text style={[styles.userRole, { color: theme.colors.textSecondary }]}>
                  {getDomainName()}
                </Text>
              </View>
            </View>
          </View>
          
          {/* Premium badge moved outside of avatar container for better spacing */}
          <View style={styles.premiumBadgeContainer}>
            <View style={[styles.subscriptionBadge, { 
              backgroundColor: isPremium 
                ? theme.isDark ? 'rgba(124, 58, 237, 0.2)' : 'rgba(124, 58, 237, 0.15)'
                : theme.isDark ? 'rgba(148, 163, 184, 0.2)' : 'rgba(148, 163, 184, 0.15)'
            }]}>
              {isPremium && <Crown size={14} color="#8B5CF6" style={styles.badgeIcon} />}
              <Text style={[styles.subscriptionText, { 
                color: isPremium ? '#8B5CF6' : theme.colors.textSecondary 
              }]}>
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Navigation Tiles */}
        <View style={styles.tilesContainer}>
          {NAVIGATION_TILES.map((tile, index) => {
            const isLocked = tile.premium && !isPremium;
            
            return (
              <Animated.View
                key={tile.id}
                entering={FadeInUp.delay(200 + (index * 50)).duration(600)}
                style={styles.tileWrapper}
              >
                <TouchableOpacity
                  style={[
                    styles.tile,
                    { 
                      backgroundColor: theme.isDark 
                        ? 'rgba(255, 255, 255, 0.05)' 
                        : 'rgba(255, 255, 255, 0.8)',
                      borderColor: theme.colors.cardBorder,
                    },
                    isLocked && styles.lockedTile
                  ]}
                  onPress={() => handleNavigate(tile.route)}
                  activeOpacity={0.8}
                  disabled={isLocked}
                >
                  <Image
                    source={{ uri: tile.bgImage }}
                    style={[
                      StyleSheet.absoluteFill,
                      styles.tileBackground,
                      isLocked && styles.lockedBackground
                    ]}
                    blurRadius={theme.isDark ? 2 : 0}
                  />
                  
                  <LinearGradient
                    colors={[
                      `${tile.color}00`,
                      `${tile.color}40`,
                      `${tile.color}80`
                    ]}
                    style={[
                      StyleSheet.absoluteFill,
                      styles.tileGradient
                    ]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0, y: 1 }}
                  />
                  
                  <View style={styles.tileContent}>
                    <View style={[styles.iconContainer, { backgroundColor: `${tile.color}30` }]}>
                      <tile.icon color={tile.color} size={24} />
                    </View>
                    
                    <Text style={[styles.tileTitle, { color: theme.colors.textPrimary }]}>
                      {tile.title}
                    </Text>
                    
                    <Text 
                      style={[styles.tileDescription, { color: theme.colors.textSecondary }]}
                      numberOfLines={2}
                    >
                      {tile.description}
                    </Text>
                  </View>
                  
                  {isLocked && (
                    <View style={styles.lockOverlay}>
                      <LinearGradient
                        colors={['rgba(0,0,0,0.5)', 'rgba(0,0,0,0.7)']}
                        style={StyleSheet.absoluteFill}
                      />
                      <Crown color="#FFFFFF" size={24} />
                      <Text style={styles.premiumText}>Premium</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </Animated.View>
            );
          })}
        </View>
        
        {/* Add bottom spacing to ensure all content is visible above the tab bar */}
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
  headerGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 300,
  },
  floatingElement: {
    position: 'absolute',
    borderRadius: 100,
    opacity: 0.1,
  },
  element1: {
    width: 150,
    height: 150,
    top: 100,
    right: -50,
  },
  element2: {
    width: 100,
    height: 100,
    bottom: 200,
    left: -30,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 120, // Extra padding to ensure content is visible above tab bar
  },
  userHeader: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  userInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 16,
    alignItems: 'center',
  },
  avatarGradient: {
    width: 84,
    height: 84,
    borderRadius: 42,
    padding: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatar: {
    width: 78,
    height: 78,
    borderRadius: 39,
  },
  avatarGlow: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    top: -8,
    left: -8,
    zIndex: -1,
  },
  premiumBadgeContainer: {
    alignItems: 'center',
    marginTop: 12, // Add space between user info and badge
    marginBottom: 12, // Add space between badge and tiles
  },
  subscriptionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    justifyContent: 'center',
    width: 120, // Fixed width for consistent appearance
  },
  badgeIcon: {
    marginRight: 6,
  },
  subscriptionText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: Platform.select({
      ios: 'Inter-Bold',
      android: 'Inter-Bold',
      default: 'Inter-Bold, sans-serif',
    }),
  },
  userTextContainer: {
    flex: 1,
  },
  greeting: {
    fontSize: 16,
    marginBottom: 4,
    fontFamily: Platform.select({
      ios: 'Inter-Regular',
      android: 'Inter-Regular',
      default: 'Inter-Regular, sans-serif',
    }),
  },
  userName: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
    fontFamily: Platform.select({
      ios: 'Inter-Bold',
      android: 'Inter-Bold',
      default: 'Inter-Bold, sans-serif',
    }),
  },
  userInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  userRole: {
    fontSize: 16,
    fontFamily: Platform.select({
      ios: 'Inter-Regular',
      android: 'Inter-Regular',
      default: 'Inter-Regular, sans-serif',
    }),
  },
  tilesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  tileWrapper: {
    width: CARD_WIDTH,
    marginBottom: 16,
  },
  tile: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    height: 180,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  lockedTile: {
    opacity: 0.9,
  },
  tileBackground: {
    opacity: 0.6,
  },
  lockedBackground: {
    opacity: 0.3,
  },
  tileGradient: {
    borderRadius: 16,
  },
  tileContent: {
    padding: 16,
    height: '100%',
    justifyContent: 'space-between',
    position: 'relative',
    zIndex: 2,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  tileTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    fontFamily: Platform.select({
      ios: 'Inter-Bold',
      android: 'Inter-Bold',
      default: 'Inter-Bold, sans-serif',
    }),
  },
  tileDescription: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: Platform.select({
      ios: 'Inter-Regular',
      android: 'Inter-Regular',
      default: 'Inter-Regular, sans-serif',
    }),
  },
  lockOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  premiumText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 8,
    fontFamily: Platform.select({
      ios: 'Inter-Bold',
      android: 'Inter-Bold',
      default: 'Inter-Bold, sans-serif',
    }),
  },
  bottomSpacer: {
    height: 80, // Extra space at the bottom to ensure content is visible
  },
});