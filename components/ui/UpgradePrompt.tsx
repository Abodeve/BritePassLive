import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Level } from '../../lib/types';
import { useThemeContext } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import GlassCard from './GlassCard';
import GradientButton from './GradientButton';
import { Lock, Check, ExternalLink } from 'lucide-react-native';
import { supabase } from '../../lib/supabase';
import { Platform, Linking } from 'react-native';


const PREMIUM_FEATURES = [
  { name: 'Salary Estimates', free: true },
  { name: 'AI Career Insights', free: false },
  { name: 'Learning Path', free: false },
  { name: 'Industry Reports', free: false },
  { name: 'Skill Gap Analysis', free: false },
];

interface UpgradePromptProps {
  requiredLevel: Level;
  title?: string;
  description?: string;
}

export default function UpgradePrompt({
  requiredLevel,
  title = 'Unlock Unlimited Value Searches',
  description = "You've used all your free searches. Upgrade to access unlimited market worth insights and career guidance.",
}: UpgradePromptProps) {
  const { theme } = useThemeContext();
  const toast = useToast();
  const [loading, setLoading] = useState(false);

  const handleUpgrade = async () => {
  try {
    setLoading(true);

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
        success_url: `${Platform.OS === 'web' ? window.location.origin : 'britepass://success'}`,
        cancel_url: `${Platform.OS === 'web' ? window.location.origin : 'britepass://cancel'}`,
      }),
    });

    const { url, error } = await response.json();
    if (error) throw new Error(error);
    if (!url) throw new Error('No checkout URL returned');

    if (Platform.OS === 'web') {
      window.location.href = url;
    } else {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        throw new Error('Device cannot open Stripe checkout URL');
      }
    }
  } catch (error) {
    console.error('Upgrade error:', error);
    toast.showToast('Failed to start upgrade process', 'error');
  } finally {
    setLoading(false);
  }
};
  return (
    <View style={styles.wrapper}>
      <GlassCard style={styles.card}>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>{title}</Text>
        <Text style={[styles.description, { color: theme.colors.textSecondary }]}>{description}</Text>

        <View style={styles.featureTable}>
          {PREMIUM_FEATURES.map((feature, index) => (
            <View key={index} style={[styles.featureRow, { borderBottomColor: theme.colors.divider }]}>
              <View style={styles.featureNameContainer}>
                {feature.free ? (
                  <Check size={20} color={theme.colors.success} />
                ) : (
                  <Lock size={20} color={theme.colors.gradientEnd} />
                )}
                <Text style={[styles.featureName, { color: theme.colors.textPrimary }]}>{feature.name}</Text>
              </View>
              <Text
                style={[
                  styles.featureStatus,
                  {
                    color: feature.free
                      ? theme.colors.success
                      : theme.colors.gradientEnd,
                  },
                ]}
              >
                {feature.free ? 'Included' : 'Premium'}
              </Text>
            </View>
          ))}
        </View>

        <GradientButton
          title={loading ? 'Processing...' : 'Unlock Premium'}
          onPress={handleUpgrade}
          style={styles.button}
          loading={loading}
          disabled={loading}
          icon={<ExternalLink color="white" size={20} />}
        />
      </GlassCard>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  card: {
    width: '100%',
    padding: 24,
    borderRadius: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  featureTable: {
    width: '100%',
    marginBottom: 24,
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
  featureName: {
    fontSize: 16,
  },
  featureStatus: {
    fontSize: 14,
    fontWeight: '600',
  },
  button: {
    width: 240,
    alignSelf: 'center',
    marginBottom: 16,
  },
});