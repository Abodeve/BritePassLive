import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Platform,
  Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Bell, Mail, Sparkles } from 'lucide-react-native';

import { useThemeContext } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';
import { useProfile } from '@/hooks/useProfile';
import GlassCard from '@/components/ui/GlassCard';
import GradientButton from '@/components/ui/GradientButton';
import BackButton from '@/components/ui/BackButton';

export default function NotificationsScreen() {
  const { theme } = useThemeContext();
  const toast = useToast();
  const { profile, saveProfile } = useProfile();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    profileRecommendations: true,
    skillOpportunities: true,
    newsletter: true,
  });

  useEffect(() => {
    if (profile?.notification_settings) {
      setSettings(profile.notification_settings);
    }
    setLoading(false);
  }, [profile]);

  const handleToggle = async (setting: keyof typeof settings) => {
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync();
    }

    setSettings(prev => ({
      ...prev,
      [setting]: !prev[setting],
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (profile) {
        const updatedProfile = {
          ...profile,
          notification_settings: settings,
        };
        await saveProfile(updatedProfile);
      }
      toast.showToast('Notification preferences saved', 'success');
    } catch (error) {
      toast.showToast('Failed to save preferences', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <LinearGradient
        colors={[theme.colors.gradientStart, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 0.6 }}
        style={styles.headerGradient}
      />

      <BackButton to="/(tabs)/settings" />
      
      <Animated.View 
        entering={FadeInDown.delay(100).duration(600)}
        style={styles.header}
      >
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
          Notification Settings
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Customize your notification preferences
        </Text>
      </Animated.View>

      <Animated.View 
        entering={FadeInUp.delay(200).duration(600)}
        style={styles.content}
      >
        <GlassCard>
          <NotificationToggle
            icon={<Bell color={theme.colors.gradientEnd} size={24} />}
            title="Profile Recommendations"
            description="Receive suggestions to improve your profile"
            value={settings.profileRecommendations}
            onToggle={() => handleToggle('profileRecommendations')}
            theme={theme}
          />

          <NotificationToggle
            icon={<Sparkles color={theme.colors.gradientEnd} size={24} />}
            title="New Skill Opportunities"
            description="Learn about relevant skill-building opportunities"
            value={settings.skillOpportunities}
            onToggle={() => handleToggle('skillOpportunities')}
            theme={theme}
          />

          <NotificationToggle
            icon={<Mail color={theme.colors.gradientEnd} size={24} />}
            title="Newsletter Subscription"
            description="Weekly updates and career insights"
            value={settings.newsletter}
            onToggle={() => handleToggle('newsletter')}
            theme={theme}
          />
        </GlassCard>
      </Animated.View>

      <Animated.View 
        entering={FadeInUp.delay(300).duration(600)}
        style={styles.footer}
      >
        <GradientButton
          title={saving ? "Saving..." : "Save Preferences"}
          onPress={handleSave}
          loading={saving}
          disabled={saving}
          style={styles.button}
        />
      </Animated.View>
    </View>
  );
}

function NotificationToggle({ icon, title, description, value, onToggle, theme }) {
  return (
    <View style={[styles.settingItem, { borderBottomColor: theme.colors.divider }]}>
      <View style={styles.settingInfo}>
        {icon}
        <View style={styles.settingText}>
          <Text style={[styles.settingTitle, { color: theme.colors.textPrimary }]}>{title}</Text>
          <Text style={[styles.settingDescription, { color: theme.colors.textSecondary }]}>{description}</Text>
        </View>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: theme.isDark ? '#3f3f3f' : '#E5E7EB', true: '#10b981' }}
        thumbColor={value ? '#fff' : '#f4f3f4'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 180,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 12,
    fontFamily: Platform.select({
      ios: 'Inter-Bold',
      android: 'Inter-Bold',
      default: 'Inter-Bold, sans-serif',
    }),
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    fontFamily: Platform.select({
      ios: 'Inter-Regular',
      android: 'Inter-Regular',
      default: 'Inter-Regular, sans-serif',
    }),
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 16,
  },
  settingText: {
    marginLeft: 16,
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
  },
  footer: {
    padding: 20,
    paddingBottom: 100,
  },
  button: {
    width: '100%',
  },
});