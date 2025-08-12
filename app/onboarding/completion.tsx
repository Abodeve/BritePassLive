import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import Logo from '../../components/ui/Logo';

import { useThemeContext } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { useProfile } from '../../hooks/useProfile';
import { supabase } from '../../lib/supabase';
import GlassCard from '../../components/ui/GlassCard';
import ProgressBar from '../../components/ui/ProgressBar';

export default function CompletionScreen() {
  const { theme } = useThemeContext();
  const toast = useToast();
  const { saveProfile } = useProfile();
  const { profileData: profileDataParam } = useLocalSearchParams();
  const [loading, setLoading] = useState(false);

  const passedProfileData = profileDataParam ? JSON.parse(profileDataParam as string) : null;

  useEffect(() => {
    if (passedProfileData) {
      createProfile();
    } else {
      toast.showToast('No profile data found', 'error');
      router.replace('/(tabs)/home');
    }
  }, []);

  const createProfile = async () => {
    try {
      console.log('🚀 Starting profile creation...');
      setLoading(true);

      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!user) throw new Error('No authenticated user');

      console.log('👤 Authenticated user:', user.email);
      console.log('📦 Profile data received:', passedProfileData);

      const profileId = await saveProfile(passedProfileData);
      console.log('💾 saveProfile result - profileId:', profileId);

      if (!profileId) throw new Error('Failed to create profile');

      toast.showToast('Profile created successfully!', 'success');

      // 📧 Trigger confirmation email via Netlify Function
      console.log('📨 Triggering confirmation email via Netlify Function...');

      const functionUrl = 'https://app-britepass-me.netlify.app/.netlify/functions/send-confirmation-email';

      const response = await fetch(functionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // No Authorization header needed for Netlify functions unless secured
        },
        body: JSON.stringify({ email: user.email }),
      });

      if (!response.ok) {
        const errorResponse = await response.json();
        console.error('❌ Netlify Function failed:', errorResponse);
        throw new Error('Failed to trigger confirmation email');
      }

      console.log('✅ Confirmation email triggered successfully for:', user.email);

      setTimeout(() => {
        router.replace('/(tabs)/home');
      }, 1500);

    } catch (error) {
      console.error('❌ CreateProfile Error:', error);
      toast.showToast(
        error instanceof Error ? error.message : 'Failed to create profile',
        'error'
      );
    } finally {
      console.log('🔚 createProfile completed.');
      setLoading(false);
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

      <ProgressBar currentStep={10} totalSteps={10} />

      <Animated.View
        entering={FadeIn.delay(100).duration(600)}
        style={styles.content}
      >
        <GlassCard style={styles.card}>
          <View style={styles.logoContainer}>
            <Logo size={100} animated />
          </View>

          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
            Welcome to BritePass!
          </Text>

          <Text style={[styles.message, { color: theme.colors.textSecondary }]}>
            We're creating your personalised career dashboard. Get ready to discover your true value...
          </Text>

          {loading && (
            <View style={styles.loadingContainer}>
              <Animated.View
                entering={FadeInDown.delay(500).duration(1000)}
                style={styles.loadingBar}
              >
                <LinearGradient
                  colors={[theme.colors.gradientStart, theme.colors.gradientEnd]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.loadingProgress}
                />
              </Animated.View>
              <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
                Creating your profile...
              </Text>
            </View>
          )}
        </GlassCard>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 180,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  card: {
    alignItems: 'center',
    maxWidth: 400,
    width: '100%',
  },
  logoContainer: {
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    backgroundColor: 'transparent',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 16,
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  loadingContainer: {
    width: '100%',
    alignItems: 'center',
  },
  loadingBar: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 16,
  },
  loadingProgress: {
    width: '100%',
    height: '100%',
  },
  loadingText: {
    fontSize: 14,
  },
});