import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';
import { 
  Paintbrush, 
  Sun, 
  Moon, 
  Smartphone,
  Check,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

import { useThemeContext } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';
import GlassCard from '@/components/ui/GlassCard';
import BackButton from '@/components/ui/BackButton';

const THEME_MODES = [
  { id: 'system', label: 'System', icon: Smartphone },
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
];

const ACCENT_COLORS = [
  { id: 'purple', colors: ['#7C3AED', '#9333EA'], lightColors: ['#8B5CF6', '#0EA5E9'] },
  { id: 'green', colors: ['#14B8A6', '#0D9488'], lightColors: ['#10B981', '#059669'] },
  { id: 'blue', colors: ['#3B82F6', '#2563EB'], lightColors: ['#60A5FA', '#3B82F6'] },
  { id: 'orange', colors: ['#F97316', '#EA580C'], lightColors: ['#FB923C', '#F97316'] },
  { id: 'pink', colors: ['#EC4899', '#DB2777'], lightColors: ['#F472B6', '#EC4899'] },
];

export default function ThemeScreen() {
  const { theme, themeMode, setThemeMode, accentColor, setAccentColor } = useThemeContext();
  const toast = useToast();

  const handleThemeModeSelect = (mode: string) => {
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync();
    }
    setThemeMode(mode as 'light' | 'dark' | 'system');
    toast.showToast(`Theme set to ${mode}`, 'success');
  };

  const handleAccentSelect = (accent: string) => {
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync();
    }
    setAccentColor(accent);
    toast.showToast('Accent color updated', 'success');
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
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Theme Settings</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Customize your app appearance
        </Text>
      </Animated.View>

      <Animated.View 
        entering={FadeInUp.delay(200).duration(600)}
        style={styles.content}
      >
        <GlassCard style={styles.section}>
          <View style={styles.sectionHeader}>
            <Paintbrush color={theme.colors.gradientEnd} size={24} />
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Theme Mode</Text>
          </View>

          <View style={styles.themeModeContainer}>
            {THEME_MODES.map((mode) => (
              <TouchableOpacity
                key={mode.id}
                style={[
                  styles.themeModeOption,
                  themeMode === mode.id && styles.selectedThemeMode,
                  { borderColor: theme.colors.cardBorder }
                ]}
                onPress={() => handleThemeModeSelect(mode.id)}
              >
                <LinearGradient
                  colors={themeMode === mode.id 
                    ? [theme.colors.gradientStart, theme.colors.gradientEnd]
                    : ['transparent', 'transparent']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.themeModeGradient}
                >
                  <mode.icon 
                    color={themeMode === mode.id ? '#FFFFFF' : theme.colors.textSecondary} 
                    size={24} 
                  />
                  <Text style={[
                    styles.themeModeText,
                    { color: themeMode === mode.id ? '#FFFFFF' : theme.colors.textPrimary }
                  ]}>
                    {mode.label}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </View>
        </GlassCard>

        <GlassCard style={styles.section}>
          <View style={styles.sectionHeader}>
            <Paintbrush color={theme.colors.gradientEnd} size={24} />
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Accent Color</Text>
          </View>

          <View style={styles.colorGrid}>
            {ACCENT_COLORS.map((color) => (
              <TouchableOpacity
                key={color.id}
                onPress={() => handleAccentSelect(color.id)}
                style={[
                  styles.colorOption,
                  accentColor === color.id && styles.selectedColor,
                  { borderColor: theme.colors.cardBorder }
                ]}
              >
                <LinearGradient
                  colors={theme.isDark ? color.colors : color.lightColors}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.colorPreview}
                >
                  {accentColor === color.id && (
                    <Check size={20} color="#FFF" style={styles.checkIcon} />
                  )}
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </View>
        </GlassCard>
      </Animated.View>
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
      default: 'Inter-Bold, sans-serif'
    }),
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    fontFamily: Platform.select({
      ios: 'Inter-Regular',
      android: 'Inter-Regular',
      default: 'Inter-Regular, sans-serif'
    }),
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    gap: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  themeModeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  themeModeOption: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  selectedThemeMode: {
    borderColor: 'transparent',
  },
  themeModeGradient: {
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    height: 100,
  },
  themeModeText: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '500',
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    justifyContent: 'center',
  },
  colorOption: {
    width: 48,
    height: 48,
    borderRadius: 24,
    padding: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  selectedColor: {
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  colorPreview: {
    width: '100%',
    height: '100%',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkIcon: {
    position: 'absolute',
  },
});