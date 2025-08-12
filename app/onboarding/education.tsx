import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';

import { useThemeContext } from '../../context/ThemeContext';
import { useOnboarding } from '../../context/OnboardingContext';
import { useToast } from '../../context/ToastContext';
import GlassCard from '../../components/ui/GlassCard';
import GradientButton from '../../components/ui/GradientButton';
import ProgressBar from '../../components/ui/ProgressBar';
import BackButton from '../../components/ui/BackButton';
import Dropdown from '../../components/ui/Dropdown';
import degreeTypes from '../../data/degree-types.json';

export default function EducationScreen() {
  const { theme } = useThemeContext();
  const toast = useToast();
  const { state, setEducation } = useOnboarding();
  const [degreeType, setDegreeType] = useState(state.education?.degreeType || '');
  const [field, setField] = useState(state.education?.field || '');
  const [institution, setInstitution] = useState(state.education?.institution || '');
  const [graduationYear, setGraduationYear] = useState(state.education?.graduationYear || '');

  const handleContinue = () => {
    if (!degreeType) {
      toast.showToast('Please select a degree type', 'warning');
      return;
    }

    setEducation({
      degreeType,
      field,
      institution,
      graduationYear,
    });

    console.log('Education State Updated:', {
      degreeType,
      field,
      institution,
      graduationYear,
    });
    
    router.push('/onboarding/work-experience');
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
            Education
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
            Tell us about your educational background
          </Text>
        </Animated.View>

        <ProgressBar currentStep={3} totalSteps={10} />

        <Animated.View 
          entering={FadeInUp.delay(200).duration(600)}
          style={styles.formContainer}
        >
          <GlassCard>
            <View style={styles.inputGroup}>
              <Dropdown
                label="Qualification *"
                value={degreeType}
                options={degreeTypes.types}
                onChange={setDegreeType}
                placeholder="Select your qualification"
                required
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Field of Study</Text>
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
                value={field}
                onChangeText={setField}
                placeholder="e.g., Computer Science"
                placeholderTextColor={theme.colors.placeholder}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Institution</Text>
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
                value={institution}
                onChangeText={setInstitution}
                placeholder="e.g., Stanford University"
                placeholderTextColor={theme.colors.placeholder}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Graduation Year</Text>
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
                value={graduationYear}
                onChangeText={setGraduationYear}
                placeholder="e.g., 2023"
                placeholderTextColor={theme.colors.placeholder}
                keyboardType="numeric"
              />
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
            disabled={!degreeType}
            style={styles.button}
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
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
  },
  formContainer: {
    paddingHorizontal: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    marginBottom: 8,
  },
  input: {
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  footer: {
    paddingHorizontal: 20,
    marginTop: 32,
  },
  button: {
    width: '100%',
  },
});