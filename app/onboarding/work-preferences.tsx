import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';
import { Chrome as Home, Building2, Building as Buildings } from 'lucide-react-native';

import { useThemeContext } from '../../context/ThemeContext';
import { useOnboarding } from '../../context/OnboardingContext';
import GlassCard from '../../components/ui/GlassCard';
import GradientButton from '../../components/ui/GradientButton';
import ProgressBar from '../../components/ui/ProgressBar';
import BackButton from '../../components/ui/BackButton';

const WORK_PREFERENCES = [
  {
    id: 'remote',
    title: 'Remote',
    description: 'Work from anywhere',
    icon: Home,
  },
  {
    id: 'hybrid',
    title: 'Hybrid',
    description: 'Mix of remote and office',
    icon: Building2,
  },
  {
    id: 'onsite',
    title: 'On-site',
    description: 'Full-time office presence',
    icon: Buildings,
  },
];

export default function WorkPreferencesScreen() {
  const { theme } = useThemeContext();
  const { setWorkPreference } = useOnboarding();
  const [selectedPreference, setSelectedPreference] = useState('');

  const handleContinue = () => {
    if (!selectedPreference) return;
    setWorkPreference(selectedPreference as 'remote' | 'hybrid' | 'onsite');
    router.push('/onboarding/career-aspirations');
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <LinearGradient
        colors={[theme.colors.gradientStart, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 0.6 }}
        style={styles.headerGradient}
      />

      <BackButton />

      <Animated.View 
        entering={FadeInDown.delay(100).duration(600)}
        style={styles.header}
      >
        <Text style={[
          styles.title,
          {
            color: theme.colors.textPrimary,
            fontFamily: Platform.select({
              ios: 'Inter-Bold',
              android: 'Inter-Bold',
              default: 'Inter-Bold, sans-serif'
            })
          }
        ]}>
          Work Preferences
        </Text>
        <Text style={[
          styles.subtitle,
          {
            color: theme.colors.textSecondary,
            fontFamily: Platform.select({
              ios: 'Inter-Regular',
              android: 'Inter-Regular',
              default: 'Inter-Regular, sans-serif'
            })
          }
        ]}>
          Tell us about your ideal work environment
        </Text>
      </Animated.View>

      <ProgressBar currentStep={7} totalSteps={10} />

      <Animated.View 
        entering={FadeInUp.delay(200).duration(600)}
        style={styles.formContainer}
      >
        <GlassCard>
          <View style={styles.preferencesContainer}>
            {WORK_PREFERENCES.map((pref) => (
              <TouchableOpacity
                key={pref.id}
                style={[
                  styles.preferenceOption,
                  { 
                    backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                    borderColor: selectedPreference === pref.id ? theme.colors.gradientEnd : 'transparent',
                  },
                ]}
                onPress={() => setSelectedPreference(pref.id)}
              >
                <LinearGradient
                  colors={[theme.colors.gradientStart, theme.colors.gradientEnd]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.iconContainer}
                >
                  <pref.icon color="white" size={24} />
                </LinearGradient>
                <View style={styles.preferenceContent}>
                  <Text style={[styles.preferenceTitle, { color: theme.colors.textPrimary }]}>{pref.title}</Text>
                  <Text style={[styles.preferenceDescription, { color: theme.colors.textSecondary }]}>
                    {pref.description}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </GlassCard>
      </Animated.View>

      <Animated.View 
        entering={FadeInUp.delay(300).duration(600)}
        style={styles.footer}
      >
        <GradientButton
          title="Continue"
          onPress={handleContinue}
          disabled={!selectedPreference}
          style={styles.button}
        />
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
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
  },
  formContainer: {
    paddingHorizontal: 20,
  },
  preferencesContainer: {
    gap: 16,
  },
  preferenceOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  selectedPreference: {
    borderColor: '#22D3EE',
    backgroundColor: 'rgba(34, 211, 238, 0.1)',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  preferenceContent: {
    flex: 1,
  },
  preferenceTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  preferenceDescription: {
    fontSize: 14,
  },
  footer: {
    paddingHorizontal: 20,
    marginTop: 32,
  },
  button: {
    width: '100%',
  },
});