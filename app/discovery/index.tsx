import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import Animated, {
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  withSpring,
  useSharedValue,
} from 'react-native-reanimated';
import { 
  Compass, 
  ArrowRight, 
  Sparkles, 
  Heart, 
  Zap, 
  Target, 
  Brain 
} from 'lucide-react-native';

import { useThemeContext } from '../../context/ThemeContext';
import { useDiscoveryContext } from '../../context/DiscoveryContext';
import GlassCard from '../../components/ui/GlassCard';
import GradientButton from '../../components/ui/GradientButton';
import ProgressBar from '../../components/ui/ProgressBar';
import BackButton from '../../components/ui/BackButton';

const DISCOVERY_STEPS = [
  {
    id: 'personalityTraits',
    title: 'Personality Traits',
    subtitle: 'What describes you best?',
    icon: Brain,
    color: '#3B82F6', // Blue
    options: [
      'Creative', 'Analytical', 'Empathetic', 'Decisive', 'Curious', 
      'Organized', 'Adventurous', 'Supportive', 'Independent', 'Collaborative'
    ],
  },
  {
    id: 'motivators',
    title: 'What Motivates You?',
    subtitle: 'What drives your passion?',
    icon: Heart,
    color: '#EF4444', // Red
    options: [
      'Making a difference', 'Financial success', 'Recognition', 'Learning', 
      'Autonomy', 'Stability', 'Innovation', 'Helping others', 'Competition', 'Growth'
    ],
  },
  {
    id: 'energyStyle',
    title: 'Energy Style',
    subtitle: 'How do you work best?',
    icon: Zap,
    color: '#F59E0B', // Amber
    options: [
      'Team-oriented', 'Independent', 'Fast-paced', 'Methodical', 
      'Flexible', 'Structured', 'Collaborative', 'Focused', 'Dynamic', 'Steady'
    ],
  },
  {
    id: 'desiredImpact',
    title: 'Desired Impact',
    subtitle: 'How do you want to make a difference?',
    icon: Target,
    color: '#10B981', // Green
    options: [
      'Leading teams', 'Solving problems', 'Creating beauty', 'Building relationships',
      'Driving innovation', 'Teaching others', 'Improving systems', 'Inspiring change',
      'Delivering results', 'Supporting growth'
    ],
  },
  {
    id: 'interestAreas',
    title: 'Interest Areas',
    subtitle: 'What fields excite you?',
    icon: Sparkles,
    color: '#8B5CF6', // Purple
    options: [
      'Technology', 'Healthcare', 'Education', 'Finance', 'Arts & Design',
      'Business', 'Science', 'Social Impact', 'Entertainment', 'Environment'
    ],
  },
];

export default function DiscoveryWizardScreen() {
  const { theme } = useThemeContext();
  const { discoveryData, updateDiscoveryData, isLoading } = useDiscoveryContext();
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const progressValue = useSharedValue(0);

  const currentStepData = DISCOVERY_STEPS[currentStep];
  const isLastStep = currentStep === DISCOVERY_STEPS.length - 1;

  useEffect(() => {
    // Load existing data for current step
    const stepKey = currentStepData.id as keyof typeof discoveryData;
    setSelectedOptions(discoveryData[stepKey] || []);
  }, [currentStep, discoveryData]);

  useEffect(() => {
    // Animate progress bar
    progressValue.value = withSpring((currentStep + 1) / DISCOVERY_STEPS.length);
  }, [currentStep]);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progressValue.value * 100}%`,
  }));

  const handleOptionToggle = (option: string) => {
    const isSelected = selectedOptions.includes(option);
    let newSelection: string[];

    if (isSelected) {
      newSelection = selectedOptions.filter(item => item !== option);
    } else {
      newSelection = [...selectedOptions, option];
    }

    setSelectedOptions(newSelection);
    
    // Update context immediately
    const stepKey = currentStepData.id as keyof typeof discoveryData;
    updateDiscoveryData(stepKey, newSelection);
  };

  const handleNext = () => {
    if (isLastStep) {
      // Log final discovery data before navigation
      console.log('Final Discovery Data:', discoveryData);
      router.push('/discovery/result');
    } else {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    } else {
      router.back();
    }
  };

  const canProceed = selectedOptions.length > 0;

  if (isLoading) {
    return (
      <View style={[styles.container, styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <Text style={[styles.loadingText, { color: theme.colors.textPrimary }]}>Loading discovery...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <LinearGradient
        colors={[theme.colors.gradientStart, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 0.6 }}
        style={styles.headerGradient}
      />

      <BackButton onPress={handleBack} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Progress Bar */}
        <Animated.View 
          entering={FadeInDown.delay(100).duration(600)}
          style={styles.progressContainer}
        >
          <View style={[styles.progressBar, { backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)' }]}>
            <Animated.View style={[styles.progressFill, progressStyle, { backgroundColor: currentStepData.color }]} />
          </View>
          <Text style={[styles.progressText, { color: theme.colors.textSecondary }]}>
            Step {currentStep + 1} of {DISCOVERY_STEPS.length}
          </Text>
        </Animated.View>

        {/* Header */}
        <Animated.View 
          entering={FadeInDown.delay(200).duration(600)}
          style={styles.header}
        >
          <View style={styles.iconContainer}>
            <LinearGradient
              colors={[currentStepData.color, currentStepData.color]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.iconBackground}
            >
              <currentStepData.icon color="white" size={32} />
            </LinearGradient>
          </View>
          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
            {currentStepData.title}
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            {currentStepData.subtitle}
          </Text>
        </Animated.View>

        {/* Options */}
        <Animated.View 
          entering={FadeInUp.delay(300).duration(600)}
          style={styles.optionsContainer}
        >
          <GlassCard>
            <View style={styles.optionsGrid}>
              {currentStepData.options.map((option, index) => (
                <Animated.View
                  key={option}
                  entering={FadeInUp.delay(400 + (index * 50)).duration(400)}
                >
                  <TouchableOpacity
                    style={[
                      styles.optionChip,
                      { 
                        backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                        borderColor: selectedOptions.includes(option) 
                          ? currentStepData.color 
                          : theme.isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)'
                      },
                      selectedOptions.includes(option) && [
                        styles.selectedOption,
                        { backgroundColor: theme.isDark 
                          ? `${currentStepData.color}33` 
                          : `${currentStepData.color}22` 
                        }
                      ],
                    ]}
                    onPress={() => handleOptionToggle(option)}
                    activeOpacity={0.7}
                  >
                    <Text style={[
                      styles.optionText,
                      { color: theme.colors.textSecondary },
                      selectedOptions.includes(option) && [
                        styles.selectedOptionText,
                        { color: currentStepData.color }
                      ],
                    ]}>
                      {option}
                    </Text>
                  </TouchableOpacity>
                </Animated.View>
              ))}
            </View>
          </GlassCard>
        </Animated.View>

        {/* Selection Count */}
        <Animated.View 
          entering={FadeInUp.delay(500).duration(600)}
          style={styles.selectionInfo}
        >
          <Text style={[styles.selectionText, { color: theme.colors.textSecondary }]}>
            {selectedOptions.length} selected • Choose as many as you like
          </Text>
        </Animated.View>

        {/* Navigation */}
        <Animated.View 
          entering={FadeInUp.delay(600).duration(600)}
          style={styles.navigationContainer}
        >
          <GradientButton
            title={isLastStep ? "Reveal My Archetype" : "Continue"}
            onPress={handleNext}
            disabled={!canProceed}
            icon={isLastStep ? <Compass color="white" size={20} /> : <ArrowRight color="white" size={20} />}
            style={styles.continueButton}
            gradientColors={[currentStepData.color, currentStepData.color]}
          />
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
  headerGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 180,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 60,
    paddingBottom: 100,
    paddingHorizontal: 20,
  },
  progressContainer: {
    marginBottom: 32,
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 14,
    textAlign: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  iconContainer: {
    marginBottom: 16,
  },
  iconBackground: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
    fontFamily: Platform.select({
      ios: 'Inter-Bold',
      android: 'Inter-Bold',
      default: 'Inter-Bold, sans-serif'
    }),
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  optionsContainer: {
    marginBottom: 24,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  optionChip: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 1,
  },
  selectedOption: {
    borderColor: '#22D3EE',
  },
  optionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  selectedOptionText: {
    fontWeight: '600',
  },
  selectionInfo: {
    alignItems: 'center',
    marginBottom: 32,
  },
  selectionText: {
    fontSize: 14,
    fontStyle: 'italic',
  },
  navigationContainer: {
    marginBottom: 20,
  },
  continueButton: {
    width: '100%',
  },
});