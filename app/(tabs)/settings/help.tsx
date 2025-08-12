import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Copy, Check } from 'lucide-react-native';

import { useThemeContext } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';
import GlassCard from '@/components/ui/GlassCard';
import BackButton from '@/components/ui/BackButton';

const SUPPORT_EMAIL = 'support@britepass.me';

export default function HelpScreen() {
  const { theme } = useThemeContext();
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
  await Clipboard.setStringAsync(SUPPORT_EMAIL);
  setCopied(true);
  toast.showToast('Email copied to clipboard', 'success');
  setTimeout(() => setCopied(false), 2000);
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
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Contact Support</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          If you need assistance, you can contact our support team by email.
        </Text>
      </Animated.View>

      <View style={styles.content}>
        <GlassCard>
          <TouchableOpacity 
            style={[
              styles.emailContainer, 
              { backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)' }
            ]}
            onPress={handleCopyEmail}
          >
            <Text style={[styles.emailText, { color: theme.colors.gradientEnd }]}>{SUPPORT_EMAIL}</Text>
            {copied ? (
              <Check size={20} color={theme.colors.success} />
            ) : (
              <Copy size={20} color={theme.colors.textSecondary} />
            )}
          </TouchableOpacity>
        </GlassCard>
      </View>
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
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  emailContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
  },
  emailText: {
    fontSize: 16,
    fontWeight: '500',
  },
});