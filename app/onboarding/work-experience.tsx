import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';
import { Plus, X } from 'lucide-react-native';

import { useThemeContext } from '../../context/ThemeContext';
import { useOnboarding } from '../../context/OnboardingContext';
import { useToast } from '../../context/ToastContext';
import GlassCard from '../../components/ui/GlassCard';
import GradientButton from '../../components/ui/GradientButton';
import ProgressBar from '../../components/ui/ProgressBar';
import BackButton from '../../components/ui/BackButton';

const MIN_WORDS = 10;

const getWordCount = (text: string | undefined): number => {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(word => word.length > 0).length;
};

interface Experience {
  title: string;
  company: string;
  startYear?: number;
  endYear?: number;
  description?: string;
}

export default function WorkExperienceScreen() {
  const { theme } = useThemeContext();
  const toast = useToast();
  const { setExperience } = useOnboarding();
  const [experiences, setExperiences] = useState<Experience[]>([
    { title: '', company: '', startYear: undefined, endYear: undefined, description: '' }
  ]);

  const handleAddExperience = () => {
    if (experiences.length >= 3) return;
    setExperiences([
      ...experiences,
      { title: '', company: '', startYear: undefined, endYear: undefined, description: '' }
    ]);
  };

  const handleRemoveExperience = (index: number) => {
    setExperiences(experiences.filter((_, i) => i !== index));
  };

  const handleUpdateExperience = (index: number, field: keyof Experience, value: string | number | undefined) => {
    const updatedExperiences = [...experiences];
    updatedExperiences[index] = { ...updatedExperiences[index], [field]: value };
    setExperiences(updatedExperiences);
  };

  const validateYears = (exp: Experience): boolean => {
    if (!exp.startYear && !exp.endYear) return true;
    if (exp.startYear && !exp.endYear) return true;
    if (!exp.startYear && exp.endYear) {
      toast.showToast('End year cannot be set without a start year', 'error');
      return false;
    }
    if (exp.startYear && exp.endYear && exp.startYear > exp.endYear) {
      toast.showToast('Start year must be before or equal to end year', 'error');
      return false;
    }
    return true;
  };

  const handleContinue = () => {
    const validExperiences = experiences.filter(exp => 
      exp.title.trim() && exp.company.trim()
    );

    if (validExperiences.length === 0) {
      toast.showToast('Please add at least one work experience', 'warning');
      return;
    }

    // Validate year ranges
    const allValid = validExperiences.every(validateYears);
    if (!allValid) return;

    setExperience(validExperiences);
    router.push('/onboarding/industry');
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
            Work Experience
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
            Tell us about your professional journey
          </Text>
        </Animated.View>

        <ProgressBar currentStep={4} totalSteps={10} />

        <Animated.View 
          entering={FadeInUp.delay(200).duration(600)}
          style={styles.formContainer}
        >
          {experiences.map((experience, index) => (
            <GlassCard key={index} style={styles.experienceCard}>
              <View style={styles.cardHeader}>
                <Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>Experience {index + 1}</Text>
                {index > 0 && (
                  <TouchableOpacity
                    onPress={() => handleRemoveExperience(index)}
                    style={styles.removeButton}
                  >
                    <X color={theme.colors.error} size={20} />
                  </TouchableOpacity>
                )}
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Job Title *</Text>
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
                  value={experience.title}
                  onChangeText={(text) => handleUpdateExperience(index, 'title', text)}
                  placeholder="e.g. Senior Software Engineer"
                  placeholderTextColor={theme.colors.placeholder}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Company *</Text>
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
                  value={experience.company}
                  onChangeText={(text) => handleUpdateExperience(index, 'company', text)}
                  placeholder="e.g. Google"
                  placeholderTextColor={theme.colors.placeholder}
                />
              </View>

              <View style={styles.yearContainer}>
                <View style={[styles.inputGroup, styles.yearInput]}>
                  <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Start Year</Text>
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
                    value={experience.startYear?.toString() || ''}
                    onChangeText={(text) => {
                      const year = text ? parseInt(text, 10) : undefined;
                      handleUpdateExperience(index, 'startYear', year);
                    }}
                    placeholder="YYYY"
                    placeholderTextColor={theme.colors.placeholder}
                    keyboardType="numeric"
                    maxLength={4}
                  />
                </View>

                <View style={[styles.inputGroup, styles.yearInput]}>
                  <Text style={[styles.label, { color: theme.colors.textSecondary }]}>End Year</Text>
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
                    value={experience.endYear?.toString() || ''}
                    onChangeText={(text) => {
                      const year = text ? parseInt(text, 10) : undefined;
                      handleUpdateExperience(index, 'endYear', year);
                    }}
                    placeholder="YYYY"
                    placeholderTextColor={theme.colors.placeholder}
                    keyboardType="numeric"
                    maxLength={4}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={[
                  styles.label, 
                  { color: theme.colors.textSecondary }
                ]}>
                  Description (min. {MIN_WORDS} words)
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    styles.textArea,
                    { 
                      color: theme.colors.textPrimary,
                      backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                      borderColor: getWordCount(experience.description) < MIN_WORDS 
                        ? theme.colors.error 
                        : theme.colors.cardBorder,
                      borderWidth: 1,
                    },
                  ]}
                  value={experience.description}
                  onChangeText={(text) => handleUpdateExperience(index, 'description', text)}
                  placeholder="Describe your key responsibilities and achievements"
                  placeholderTextColor={theme.colors.placeholder}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
                <Text
                  style={[
                    styles.wordCount,
                    {
                      color:
                        getWordCount(experience.description) < MIN_WORDS
                          ? theme.colors.error
                          : theme.colors.textSecondary,
                    },
                  ]}
                >
                  {getWordCount(experience.description)} / {MIN_WORDS} words
                </Text>
              </View>
            </GlassCard>
          ))}

          {experiences.length < 3 && (
            <TouchableOpacity
              style={styles.addButton}
              onPress={handleAddExperience}
            >
              <Plus color={theme.colors.gradientEnd} size={20} />
              <Text style={[styles.addButtonText, { color: theme.colors.gradientEnd }]}>Add Another Role</Text>
            </TouchableOpacity>
          )}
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
    gap: 16,
  },
  experienceCard: {
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  removeButton: {
    padding: 4,
  },
  inputGroup: {
    marginBottom: 16,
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
  yearContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  yearInput: {
    flex: 1,
    marginBottom: 0,
  },
  textArea: {
    height: 120,
    paddingTop: 12,
    paddingBottom: 12,
    textAlignVertical: 'top',
  },
  wordCount: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'right',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  addButtonText: {
    fontSize: 16,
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