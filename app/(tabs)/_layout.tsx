import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Dimensions,
  ScrollView,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { Tabs } from 'expo-router';
import { BlurView } from 'expo-blur';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
  Easing,
} from 'react-native-reanimated';
import {
  User,
  Target,
  Sparkles,
  GraduationCap,
  Settings,
  Bell,
  Moon,
  CreditCard,
  LogOut,
  Lock,
  ChevronRight,
  Zap,
  ChartBar as BarChart4,
  PiggyBank,
  Compass,
  Chrome as Home,
  Search
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

import { useThemeContext } from '@/context/ThemeContext';
import { useProfile } from '@/hooks/useProfile';
import { supabase } from '@/lib/supabase';
import GradientButton from '@/components/ui/GradientButton';
import { useFocusEffect } from '@react-navigation/native';
import Logo from '@/assets/images/logo.png';
import FloatingTabBar from '@/components/ui/FloatingTabBar';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DRAWER_WIDTH = Math.min(SCREEN_WIDTH * 0.85, 400);

export default function TabLayout() {
  const { theme } = useThemeContext();
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);
  const drawerProgress = useSharedValue(0);

  React.useEffect(() => {
    console.log('🔓 Registering global drawer toggle');
    (global as any).setDrawerOpen = (open: boolean) => {
      console.log(`📬 Drawer set to: ${open}`);
      setIsDrawerOpen(open);
    };
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <DrawerMenu
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        progress={drawerProgress}
      />

      <Tabs
        tabBar={(props) => <FloatingTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            position: 'absolute',
            height: 60,
            backgroundColor: theme.isDark ? 'rgba(18, 18, 18, 0.8)' : 'rgba(255, 255, 255, 0.8)',
            borderTopWidth: 0,
          },
        }}
        sceneContainerStyle={{
          backgroundColor: theme.colors.background,
        }}
      >
        <Tabs.Screen name="home" options={{ title: 'Home' }} />
        <Tabs.Screen name="index" options={{ title: 'Profile' }} />
        <Tabs.Screen name="value" options={{ title: 'Value' }} />
        <Tabs.Screen name="courses" options={{ title: 'Courses' }} />
        <Tabs.Screen name="skills" options={{ title: 'Skills' }} />
        <Tabs.Screen name="market-trends" options={{ title: 'Trends' }} />
        <Tabs.Screen name="path-builder" options={{ title: 'Path Builder' }} />
        <Tabs.Screen name="pathfinder" options={{ title: 'PathFinder' }} />
        <Tabs.Screen name="edit-profile" options={{ href: null }} />
      </Tabs>
    </View>
  );
}

// DrawerMenu component
function DrawerMenu({ isOpen, onClose, progress }) {
  const { theme } = useThemeContext();
  const { profile, getProfile } = useProfile();

  useEffect(() => {
    if (isOpen && profile?.id) {
      getProfile(profile.id, true);
    }
  }, [isOpen]);

  useEffect(() => {
    progress.value = withTiming(isOpen ? 1 : 0, {
      duration: 300,
      easing: Easing.inOut(Easing.ease),
    });
  }, [isOpen]);

  const drawerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: interpolate(progress.value, [0, 1], [-DRAWER_WIDTH, 0]),
      },
    ],
  }));

  const overlayAnimatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 1], [0, 1]),
  }));

  const getDomainName = () => {
    try {
      if (!profile?.domain) return 'Role not set';
      const parsed = typeof profile.domain === 'string' ? JSON.parse(profile.domain) : profile.domain;
      return parsed?.name || parsed || 'Role not set';
    } catch {
      return profile?.domain || 'Role not set';
    }
  };

  const handleNavigation = (route, premium = false) => {
    router.push(route);
    onClose();
  };

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      onClose();
      router.replace('/auth/entry');
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const MENU_ITEMS = [
    {
      id: 'home',
      icon: Home,
      label: 'Home',
      route: '/(tabs)/home',
      premium: false
    },
    {
      id: 'profile',
      icon: User,
      label: 'Profile',
      route: '/(tabs)',
      premium: false
    },
    {
      id: 'value',
      icon: Target,
      label: 'Market Worth',
      route: '/(tabs)/value',
      premium: false
    },
    {
      id: 'discovery',
      icon: Search,
      label: 'Discovery',
      route: '/discovery',
      premium: false
    },
    {
      id: 'courses',
      icon: GraduationCap,
      label: 'Recommended Courses',
      route: '/(tabs)/courses',
      premium: true
    },
    {
      id: 'skills',
      icon: Zap,
      label: 'Skill Map & Gaps',
      route: '/(tabs)/skills',
      premium: true
    },
    {
      id: 'path-builder',
      icon: Sparkles,
      label: 'Path Builder',
      route: '/(tabs)/path-builder',
      premium: true
    },
    {
      id: 'pathfinder',
      icon: Compass,
      label: 'Path Finder',
      route: '/(tabs)/pathfinder',
      premium: true
    },
    {
      id: 'market-trends',
      icon: BarChart4,
      label: 'Market Trends',
      route: '/(tabs)/market-trends',
      premium: false
    },
    {
      id: 'settings',
      icon: Settings,
      label: 'Settings',
      route: '/(tabs)/settings',
      premium: false
    },
  ];

  const SETTINGS_ITEMS = [
    { id: 'notifications', icon: Bell, label: 'Notifications', route: '/(tabs)/notifications' },
    { id: 'theme', icon: Moon, label: 'Theme Settings', route: '/(tabs)/settings/theme' },
    { id: 'subscription', icon: CreditCard, label: 'Subscription', route: '/(tabs)/settings/subscription' },
  ];

  if (!isOpen || !profile) return null;

  const avatarSource = profile?.avatarUrl
    ? { uri: `${profile.avatarUrl}?t=${Date.now()}` }
    : Logo;

  const DrawerContentInner = () => (
    <>
      <View style={[styles.header, { borderBottomColor: theme.colors.divider }]}>
        <Image source={avatarSource} style={styles.avatar} />
        <Text style={[styles.name, { color: theme.colors.textPrimary }]}>
          {profile?.firstName} {profile?.lastName}
        </Text>
        <Text style={[styles.title, { color: theme.colors.textSecondary }]}>
          {getDomainName()}
        </Text>
      </View>

      <View style={styles.menuSection}>
        {MENU_ITEMS.map((item, index) => (
          <TouchableOpacity
            key={item.id}
            style={[
              styles.menuItem,
              router.pathname === item.route && [
                styles.activeMenuItem,
                { backgroundColor: theme.isDark 
                  ? 'rgba(34, 211, 238, 0.1)' 
                  : 'rgba(34, 211, 238, 0.15)' 
                }
              ],
            ]}
            onPress={() => handleNavigation(item.route, item.premium)}
          >
            <View style={styles.menuItemContent}>
              <item.icon
                size={24}
                color={router.pathname === item.route 
                  ? theme.colors.gradientEnd 
                  : theme.colors.textSecondary}
              />
              <Text style={[
                styles.menuItemText,
                { color: theme.colors.textSecondary },
                router.pathname === item.route && [
                  styles.activeMenuItemText,
                  { color: theme.colors.gradientEnd }
                ],
                item.premium && profile?.level === 'free' && styles.premiumLockedText,
              ]}>
                {item.label}
              </Text>
            </View>
            {item.premium && profile?.level === 'free' && (
              <Lock size={20} color={theme.colors.textSecondary} />
            )}
            <ChevronRight size={20} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        ))}
      </View>

      <View style={[styles.divider, { backgroundColor: theme.colors.divider }]} />

      <View style={styles.menuSection}>
        {SETTINGS_ITEMS.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[
              styles.menuItem,
              router.pathname === item.route && [
                styles.activeMenuItem,
                { backgroundColor: theme.isDark 
                  ? 'rgba(34, 211, 238, 0.1)' 
                  : 'rgba(34, 211, 238, 0.15)' 
                }
              ],
            ]}
            onPress={() => handleNavigation(item.route)}
          >
            <View style={styles.menuItemContent}>
              <item.icon
                size={24}
                color={router.pathname === item.route 
                  ? theme.colors.gradientEnd 
                  : theme.colors.textSecondary}
              />
              <Text style={[
                styles.menuItemText,
                { color: theme.colors.textSecondary },
                router.pathname === item.route && [
                  styles.activeMenuItemText,
                  { color: theme.colors.gradientEnd }
                ],
              ]}>
                {item.label}
              </Text>
            </View>
            <ChevronRight size={20} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        ))}

        <TouchableOpacity 
          style={styles.menuItem} 
          onPress={handleSignOut}
        >
          <View style={styles.menuItemContent}>
            <LogOut size={24} color={theme.colors.error} />
            <Text style={[styles.menuItemText, { color: theme.colors.error }]}>
              Sign Out
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {profile?.level === 'free' && (
        <View style={styles.upgradeSection}>
          <GradientButton
            title="Upgrade to Premium"
            onPress={() => handleNavigation('/(tabs)/settings/subscription')}
            style={styles.upgradeButton}
          />
        </View>
      )}
    </>
  );

  const drawerContent = (
    <ScrollView
      contentContainerStyle={{ paddingBottom: 60 }}
      showsVerticalScrollIndicator={false}
      overScrollMode="never"
      bounces={false}
    >
      <DrawerContentInner />
    </ScrollView>
  );

  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 1000 }]}>
      <TouchableOpacity
        style={StyleSheet.absoluteFill}
        onPress={onClose}
        activeOpacity={1}
      >
        <Animated.View 
          style={[
            styles.overlay, 
            overlayAnimatedStyle, 
            { backgroundColor: theme.isDark ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.3)' }
          ]} 
        />
      </TouchableOpacity>
      <Animated.View style={[styles.drawer, drawerAnimatedStyle]}>
        {Platform.OS === 'web' ? (
          <View style={[
            styles.drawerContent, 
            { 
              backgroundColor: theme.isDark 
                ? `${theme.colors.cardPrimary}DD` 
                : `${theme.colors.cardPrimary}DD`,
              borderRightColor: theme.colors.cardBorder,
              borderRightWidth: 1,
            }
          ]}>
            {drawerContent}
          </View>
        ) : (
          <BlurView 
            intensity={80} 
            tint={theme.isDark ? "dark" : "light"} 
            style={[
              styles.drawerContent,
              {
                backgroundColor: theme.isDark 
                  ? `${theme.colors.cardPrimary}88` 
                  : `${theme.colors.cardPrimary}88`,
                borderRightColor: theme.colors.cardBorder,
                borderRightWidth: 1,
              }
            ]}
          >
            {drawerContent}
          </BlurView>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  drawer: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: DRAWER_WIDTH,
    backgroundColor: 'transparent',
  },
  drawerContent: {
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    overflow: 'hidden',
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    marginBottom: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 12,
  },
  name: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 4,
  },
  title: {
    fontSize: 16,
  },
  menuSection: {
    paddingHorizontal: 12,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 12,
    marginBottom: 4,
  },
  menuItemContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  activeMenuItem: {
  },
  menuItemText: {
    fontSize: 16,
    marginLeft: 12,
  },
  activeMenuItemText: {
    fontWeight: '600',
  },
  premiumLockedText: {
    opacity: 0.5,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  upgradeSection: {
    padding: 20,
    marginTop: 'auto',
  },
  upgradeButton: {
    marginBottom: 8,
  },
});