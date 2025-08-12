import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';

import { useThemeContext } from '../../context/ThemeContext';
import { useOnboarding } from '../../context/OnboardingContext';
import GlassCard from '../../components/ui/GlassCard';
import GradientButton from '../../components/ui/GradientButton';
import ProgressBar from '../../components/ui/ProgressBar';
import BackButton from '../../components/ui/BackButton';

const PERSONALITY_PROMPTS = [
  {
    question: "How do you prefer to solve problems?",
    options: [
      { id: 'analytical', text: 'Through careful analysis and planning' },
      { id: 'intuitive', text: 'By following my intuition and experience' },
      { id: 'collaborative', text: 'By discussing with others' },
    ],
  },
  {
    question: "In a team setting, you typically:",
    options: [
      { id: 'leader', text: 'Take charge and guide others' },
      { id: 'supporter', text: 'Help others and maintain harmony' },
      { id: 'executor', text: 'Focus on getting things done' },
    ],
  },
  {
    question: "When learning something new, you prefer:",
    options: [
      { id: 'hands-on', text: 'Learning by doing' },
      { id: 'theoretical', text: 'Understanding the theory first' },
      { id: 'observational', text: 'Watching others and then trying' },
    ],
  },
  {
    question: "Under pressure, you tend to:",
    options: [
      { id: 'focused', text: 'Stay focused and methodical' },
      { id: 'adaptive', text: 'Adapt and find creative solutions' },
      { id: 'collaborative', text: 'Seek support and input' },
    ],
  },
];

export default function PersonalityScreen() {
  const { theme } = useThemeContext();
  const { setPersonalityTraits } = useOnboarding();
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const handleSelectOption = (questionIndex: number, optionId: string) => {
    const updatedAnswers = {
      ...answers,
      [`question_${questionIndex}`]: optionId,
    };
    console.log(`🧠 Selected for Q${questionIndex}:`, optionId);
    setAnswers(updatedAnswers);
  };

  const handleContinue = () => {
    if (Object.keys(answers).length < PERSONALITY_PROMPTS.length) return;
    
    // Map answers to trait values
    const traits = Object.values(answers).map(trait => 
      trait.charAt(0).toUpperCase() + trait.slice(1)
    );
    
    console.log('✅ Personality Traits saved:', traits);
    setPersonalityTraits(traits);
    router.push('/onboarding/summary');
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

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View 
          entering={FadeInDown.delay(100).duration(600)}
          style={styles.header}
        >
          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
            Personality Snapshot
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Help us understand your work style
          </Text>
        </Animated.View>

        <ProgressBar currentStep={9} totalSteps={10} />

        <Animated.View 
          entering={FadeInUp.delay(200).duration(600)}
          style={styles.formContainer}
        >
          {PERSONALITY_PROMPTS.map((prompt, questionIndex) => (
            <GlassCard key={questionIndex} style={styles.promptCard}>
              <Text style={[styles.question, { color: theme.colors.textPrimary }]}>{prompt.question}</Text>
              <View style={styles.optionsContainer}>
                {prompt.options.map((option) => (
                  <TouchableOpacity
                    key={option.id}
                    style={[
                      styles.option,
                      { borderColor: theme.colors.cardBorder },
                      answers[`question_${questionIndex}`] === option.id && [
                        styles.selectedOption,
                        { borderColor: theme.colors.gradientEnd }
                      ],
                    ]}
                    onPress={() => handleSelectOption(questionIndex, option.id)}
                  >
                    <LinearGradient
                      colors={answers[`question_${questionIndex}`] === option.id
                        ? [theme.colors.gradientStart, theme.colors.gradientEnd]
                        : [theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)', theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={StyleSheet.absoluteFill}
                    />
                    <Text style={[
                      styles.optionText,
                      { color: answers[`question_${questionIndex}`] === option.id ? '#FFFFFF' : theme.colors.textSecondary },
                      answers[`question_${questionIndex}`] === option.id && styles.selectedOptionText,
                    ]}>
                      {option.text}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </GlassCard>
          ))}
        </Animated.View>

        <Animated.View 
          entering={FadeInUp.delay(300).duration(600)}
          style={styles.footer}
        >
          <GradientButton
            title="Continue"
            onPress={handleContinue}
            disabled={Object.keys(answers).length < PERSONALITY_PROMPTS.length}
            style={styles.button}
          />
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerGradient: {
    position: 'absolute',
    top: 0, left: 0, right: 0, height: 180,
  },
  scrollView: { flex: 1 },
  scrollContent: {
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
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
  formContainer: {
    paddingHorizontal: 20,
    gap: 16,
  },
  promptCard: {
    marginBottom: 16,
  },
  question: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  optionsContainer: {
    gap: 12,
  },
  option: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
  },
  selectedOption: {
    borderWidth: 1,
  },
  optionText: {
    fontSize: 16,
    padding: 16,
  },
  selectedOptionText: {
    fontWeight: '600',
  },
  footer: {
    paddingHorizontal: 20,
    marginTop: 32,
  },
  button: {
    width: '100%',
  },
});