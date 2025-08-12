import React, { useState } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { 
  FadeInDown,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { CreditCard, Sparkles } from 'lucide-react-native';

import { useThemeContext } from '@/context/ThemeContext';
import { useLevel } from '@/context/LevelContext';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/context/ToastContext';
import { useProfile } from '@/hooks/useProfile';
import GlassCard from '@/components/ui/GlassCard';
import GradientButton from '@/components/ui/GradientButton';
import BackButton from '@/components/ui/BackButton';
import * as Linking from 'expo-linking';

export default function SubscriptionScreen() {
  const { theme } = useThemeContext();
  const { level } = useLevel();
  const toast = useToast();
  const { profile, saveProfile } = useProfile();
  const [loading, setLoading] = useState(false);

  // Animation values
  const sparkle = useSharedValue(0);
  const pulse = useSharedValue(1);

  React.useEffect(() => {
    sparkle.value = withRepeat(withTiming(360, { duration: 8000 }), -1, false);
    pulse.value = withRepeat(withTiming(1.02, { duration: 3000 }), -1, true);
  }, []);

  const sparkleStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${sparkle.value}deg` }],
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

 const handleManageSubscription = async () => {
  try {
    setLoading(true);

    // Step 1: Get current session
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !session?.access_token) {
      throw new Error('User not authenticated');
    }

    const token = session.access_token;

    // Step 2: Check for cached portal URL in stripe_customers
    const { data: customerRecord, error: fetchError } = await supabase
      .from('stripe_customers')
      .select('subscription_portal_url')
      .eq('user_id', profile.id)
      .single();

    if (fetchError) {
      console.warn('No existing Stripe record found:', fetchError.message);
    }

    if (customerRecord?.subscription_portal_url) {
      if (Platform.OS === 'web') {
        window.location.href = customerRecord.subscription_portal_url;
      } else {
        Linking.openURL(customerRecord.subscription_portal_url);
      }
      return;
    }

    // Step 3: Call edge function to create a new portal session
    const response = await fetch(`${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/stripe-portal`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    const json = await response.json();
    if (!response.ok || !json?.url) {
      throw new Error(json.error || 'Failed to create portal session');
    }

    // Step 4: Redirect to the new portal session
    if (Platform.OS === 'web') {
      window.location.href = json.url;
    } else {
      Linking.openURL(json.url);
    }

  } catch (err) {
    console.error('Manage Subscription Error:', err);
    toast.showToast('Could not open Stripe portal. Please try again.', 'error');
  } finally {
    setLoading(false);
  }
};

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
        { backgroundColor: theme.isDark ? '#7C3AED' : 'rgba(124, 58, 237, 0.2)' }
      ]} />
      <Animated.View style={[
        styles.floatingElement, 
        styles.element2, 
        sparkleStyle, 
        { backgroundColor: theme.isDark ? '#8B5CF6' : 'rgba(139, 92, 246, 0.2)' }
      ]} />

      <BackButton to="/(tabs)/settings" />

      <Animated.View 
        entering={FadeInDown.delay(100).duration(600)}
        style={styles.header}
      >
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Subscription</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Manage your subscription and billing
        </Text>
      </Animated.View>

      <View style={styles.content}>
        <GlassCard style={styles.enhancedCard}>
          <LinearGradient
            colors={theme.isDark 
              ? ['rgba(124, 58, 237, 0.1)', 'rgba(139, 92, 246, 0.05)']
              : ['rgba(124, 58, 237, 0.05)', 'rgba(139, 92, 246, 0.02)']}
            style={styles.cardGradient}
          />
          
          <View style={[
            styles.levelBadge,
            { backgroundColor: theme.isDark ? 'rgba(124, 58, 237, 0.2)' : 'rgba(124, 58, 237, 0.1)' }
          ]}>
            <LinearGradient
              colors={['#7C3AED', '#8B5CF6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.badgeGradient}
            />
            <Animated.View style={sparkleStyle}>
              <Sparkles color="#FFFFFF" size={20} />
            </Animated.View>
            <Text style={styles.levelText}>{level.charAt(0).toUpperCase() + level.slice(1)} Level</Text>
          </View>

          <View style={styles.infoSection}>
            <View style={[styles.infoRow, { borderBottomColor: theme.colors.divider }]}>
              <Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>Billing Provider</Text>
              <View style={styles.infoValue}>
                <CreditCard size={16} color={theme.colors.textSecondary} />
                <Text style={[styles.infoText, { color: theme.colors.textPrimary }]}>Stripe</Text>
              </View>
            </View>

            <View style={[styles.infoRow, { borderBottomColor: theme.colors.divider }]}>
              <Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>Renewal Status</Text>
              <Text style={[styles.infoText, { color: theme.colors.success }]}>Active</Text>
            </View>

            <View style={[styles.infoRow, { borderBottomColor: theme.colors.divider }]}>
              <Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>Next Billing Date</Text>
              <Text style={[styles.infoText, { color: theme.colors.textPrimary }]}>
                {profile?.subscription_renewal_date || 'June 7, 2024'}
              </Text>
            </View>
          </View>

          <GradientButton
            title="Manage Subscription"
            onPress={handleManageSubscription}
            loading={loading}
            disabled={loading}
            style={[styles.button, styles.enhancedButton]}
            gradientColors={['#7C3AED', '#8B5CF6']}
          />
        </GlassCard>
      </View>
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
    height: 180,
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
    bottom: 300,
    left: -15,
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
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  enhancedCard: {
    borderWidth: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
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
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginBottom: 24,
    gap: 8,
    position: 'relative',
    overflow: 'hidden',
  },
  badgeGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 20,
  },
  levelText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    zIndex: 1,
  },
  infoSection: {
    marginBottom: 24,
    zIndex: 1,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  infoLabel: {
    fontSize: 14,
  },
  infoValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoText: {
    fontSize: 14,
    fontWeight: '500',
  },
  button: {
    marginTop: 8,
  },
  enhancedButton: {
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    zIndex: 1,
  },
});