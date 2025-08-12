import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Platform,
  Pressable,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  withSpring,
  useSharedValue,
} from 'react-native-reanimated';
import { Target, Sparkles } from 'lucide-react-native';

import { useThemeContext } from '../../context/ThemeContext';
import { useOnboarding } from '../../context/OnboardingContext';
import GlassCard from '../../components/ui/GlassCard';
import GradientButton from '../../components/ui/GradientButton';
import ProgressBar from '../../components/ui/ProgressBar';
import BackButton from '../../components/ui/BackButton';

const CAREER_STARTERS = [
  "In 5 years, I hope to…",
  "My dream job would be…",
  "I want to become…"
];

export default function CareerAspirationsScreen() {
  const { theme } = useThemeContext();
  const { setAspirations } = useOnboarding();
  const [aspirationsText, setAspirationsText] = useState('');
  const [showStarters, setShowStarters] = useState(false);
  const pulseScale = useSharedValue(1);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const handleTextChange = (text: string) => {
    setAspirationsText(text);
    pulseScale.value = withSpring(1.02, {}, () => {
      pulseScale.value = withSpring(1);
    });
  };

  const handleStarterSelect = (starter: string) => {
    setAspirationsText(starter);
    setShowStarters(false);
  };

  const handleContinue = () => {
    setAspirations(aspirationsText);
    router.push('/onboarding/personality');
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
          Career Aspirations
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
          Tell us about your dream career
        </Text>
      </Animated.View>

      <ProgressBar currentStep={8} totalSteps={10} />

      <Animated.View 
        entering={FadeInUp.delay(200).duration(600)}
        style={styles.content}
      >
        <GlassCard>
          <View style={styles.aspirationsHeader}>
            <Target color={theme.colors.gradientEnd} size={24} />
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Where do you see yourself in 3-5 years?</Text>
          </View>
          
          <Text style={[styles.aspirationsHint, { color: theme.colors.textSecondary }]}>
            Describe your dream job or ideal career destination. Imagine your perfect title, what you'd be doing, and the kind of impact you'd like to have.
          </Text>

          <Animated.View style={[styles.textAreaContainer, pulseStyle]}>
            <TextInput
              style={[
                styles.input, 
                { 
                  color: theme.colors.textPrimary,
                  backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                  borderColor: theme.colors.cardBorder,
                  borderWidth: 1,
                }
              ]}
              value={aspirationsText}
              onChangeText={handleTextChange}
              placeholder="e.g. I want to become a Lead UX Designer at a socially responsible company designing tools that improve accessibility for underrepresented communities."
              placeholderTextColor={theme.colors.placeholder}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </Animated.View>

          <Text style={[styles.characterCount, { color: theme.colors.textSecondary }]}>
            {aspirationsText.length} / 200 characters recommended
          </Text>

          {!showStarters && !aspirationsText && (
            <Pressable 
              style={[
                styles.startersButton,
                { backgroundColor: theme.isDark ? 'rgba(124, 58, 237, 0.1)' : 'rgba(124, 58, 237, 0.08)' }
              ]}
              onPress={() => setShowStarters(true)}
            >
              <Sparkles color={theme.colors.gradientEnd} size={16} />
              <Text style={[styles.startersButtonText, { color: theme.colors.gradientEnd }]}>
                Need inspiration? Try a sentence starter
              </Text>
            </Pressable>
          )}

          {showStarters && (
            <View style={styles.startersContainer}>
              {CAREER_STARTERS.map((starter, index) => (
                <Pressable
                  key={index}
                  style={[
                    styles.starterChip,
                    { 
                      backgroundColor: theme.isDark ? 'rgba(124, 58, 237, 0.1)' : 'rgba(124, 58, 237, 0.08)',
                      borderColor: theme.isDark ? 'rgba(124, 58, 237, 0.2)' : 'rgba(124, 58, 237, 0.15)',
                    }
                  ]}
                  onPress={() => handleStarterSelect(starter)}
                >
                  <Text style={[styles.starterText, { color: theme.colors.gradientEnd }]}>{starter}</Text>
                </Pressable>
              ))}
            </View>
          )}

          <Text style={[styles.alignmentHint, { color: theme.colors.textSecondary }]}>
            This helps us align your journey toward your ideal role
          </Text>
        </GlassCard>
      </Animated.View>

      <Animated.View 
        entering={FadeInUp.delay(300).duration(600)}
        style={styles.footer}
      >
        <GradientButton
          title="Continue"
          onPress={handleContinue}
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
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  aspirationsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  aspirationsHint: {
    fontSize: 14,
    marginBottom: 16,
    lineHeight: 20,
  },
  textAreaContainer: {
    borderRadius: 12,
    padding: 2,
  },
  input: {
    minHeight: 120,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  characterCount: {
    fontSize: 12,
    marginTop: 8,
    textAlign: 'right',
  },
  startersButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    padding: 12,
    borderRadius: 12,
    alignSelf: 'center',
  },
  startersButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  startersContainer: {
    marginTop: 16,
    gap: 8,
  },
  starterChip: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  starterText: {
    fontSize: 14,
  },
  alignmentHint: {
    fontSize: 13,
    marginTop: 16,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  footer: {
    paddingHorizontal: 20,
    marginTop: 32,
    marginBottom: 40,
  },
  button: {
    width: '100%',
  },
});