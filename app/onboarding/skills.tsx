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
import { getDomainSkills } from '../../lib/skills';
import softSkillsData from '../../data/soft-skills.json';

export default function SkillsScreen() {
  const { theme } = useThemeContext();
  const { state, setHardSkills, setSoftSkills } = useOnboarding();
  const [selectedHardSkills, setSelectedHardSkills] = useState<string[]>([]);
  const [selectedSoftSkills, setSelectedSoftSkills] = useState<string[]>([]);

  const domainSkills = getDomainSkills(state.domain);
  const softSkills = softSkillsData.soft_skills;

  const toggleHardSkill = (skill: string) => {
    const updated = selectedHardSkills.includes(skill)
      ? selectedHardSkills.filter(s => s !== skill)
      : [...selectedHardSkills, skill];
    setSelectedHardSkills(updated);
    setHardSkills(updated);
  };

  const toggleSoftSkill = (skill: string) => {
    const updated = selectedSoftSkills.includes(skill)
      ? selectedSoftSkills.filter(s => s !== skill)
      : [...selectedSoftSkills, skill];
    setSelectedSoftSkills(updated);
    setSoftSkills(updated);
  };

  const handleContinue = () => {
    if (selectedHardSkills.length >= 3 && selectedSoftSkills.length >= 3) {
      router.push('/onboarding/work-preferences');
    }
  };

  const isValid = selectedHardSkills.length >= 3 && selectedSoftSkills.length >= 3;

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
            Your Skills
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Select at least 3 hard and 3 soft skills
          </Text>
        </Animated.View>

        <ProgressBar currentStep={3} totalSteps={5} />

        <Animated.View 
          entering={FadeInUp.delay(200).duration(600)}
          style={styles.formContainer}
        >
          <GlassCard>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              Domain Skills
            </Text>
            <View style={styles.skillsGrid}>
              {domainSkills.map((skill, index) => (
                <TouchableOpacity
                  key={`domain-${skill}-${index}`}
                  style={[
                    styles.skillOption,
                    { 
                      backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                      borderColor: selectedHardSkills.includes(skill) ? theme.colors.gradientEnd : 'transparent',
                    }
                  ]}
                  onPress={() => toggleHardSkill(skill)}
                >
                  <LinearGradient
                    colors={selectedHardSkills.includes(skill)
                      ? [theme.colors.gradientStart, theme.colors.gradientEnd]
                      : ['transparent', 'transparent']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={StyleSheet.absoluteFill}
                  />
                  <Text style={[
                    styles.skillText,
                    { color: selectedHardSkills.includes(skill) ? '#FFFFFF' : theme.colors.textSecondary },
                    selectedHardSkills.includes(skill) && styles.selectedSkillText,
                  ]}>
                    {skill}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </GlassCard>

          <GlassCard style={{ marginTop: 20 }}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              Soft Skills
            </Text>
            <View style={styles.skillsGrid}>
              {softSkills.map((skill, index) => (
                <TouchableOpacity
                  key={`soft-${skill}-${index}`}
                  style={[
                    styles.skillOption,
                    { 
                      backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                      borderColor: selectedSoftSkills.includes(skill) ? theme.colors.gradientEnd : 'transparent',
                    }
                  ]}
                  onPress={() => toggleSoftSkill(skill)}
                >
                  <LinearGradient
                    colors={selectedSoftSkills.includes(skill)
                      ? [theme.colors.gradientStart, theme.colors.gradientEnd]
                      : ['transparent', 'transparent']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={StyleSheet.absoluteFill}
                  />
                  <Text style={[
                    styles.skillText,
                    { color: selectedSoftSkills.includes(skill) ? '#FFFFFF' : theme.colors.textSecondary },
                    selectedSoftSkills.includes(skill) && styles.selectedSkillText,
                  ]}>
                    {skill}
                  </Text>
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
            disabled={!isValid}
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
  sectionTitle: {
    fontSize: 18,
    marginBottom: 16,
  },
  skillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  skillOption: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 8,
    borderWidth: 1,
  },
  skillText: {
    fontSize: 14,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  selectedSkillText: {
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