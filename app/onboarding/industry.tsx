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
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

import { useThemeContext } from '../../context/ThemeContext';
import { useOnboarding } from '../../context/OnboardingContext';
import { getAllIndustries } from '../../lib/skills';
import GlassCard from '../../components/ui/GlassCard';
import GradientButton from '../../components/ui/GradientButton';
import ProgressBar from '../../components/ui/ProgressBar';
import BackButton from '../../components/ui/BackButton';

export default function IndustryScreen() {
  const { theme } = useThemeContext();
  const { setIndustry } = useOnboarding();
  const [selectedIndustry, setSelectedIndustry] = useState('');

  const industries = getAllIndustries();

  const handleContinue = () => {
    if (!selectedIndustry) return;
    setIndustry(selectedIndustry);
    router.push('/onboarding/domain');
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
        <Animated.View entering={FadeInDown.delay(100).duration(600)} style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
            Industry
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Select your industry of interest
          </Text>
        </Animated.View>

        <ProgressBar currentStep={4} totalSteps={5} />

        <Animated.View entering={FadeInUp.delay(200).duration(600)} style={styles.formContainer}>
          <GlassCard>
            <View style={styles.industriesGrid}>
              {industries.map((industry) => (
                <TouchableOpacity
                  key={industry}
                  style={[
                    styles.industryOption,
                    { 
                      borderColor: selectedIndustry === industry 
                        ? theme.colors.gradientEnd 
                        : 'transparent',
                    },
                  ]}
                  onPress={() => setSelectedIndustry(industry)}
                >
                  <LinearGradient
                    colors={
                      selectedIndustry === industry
                        ? [theme.colors.gradientStart, theme.colors.gradientEnd]
                        : [theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)', theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)']
                    }
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={StyleSheet.absoluteFill}
                  />
                  <Text
                    style={[
                      styles.industryText,
                      { color: selectedIndustry === industry ? '#FFFFFF' : theme.colors.textSecondary },
                      selectedIndustry === industry && styles.selectedIndustryText,
                    ]}
                  >
                    {industry}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </GlassCard>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(300).duration(600)} style={styles.footer}>
          <GradientButton
            title="Continue"
            onPress={handleContinue}
            disabled={!selectedIndustry}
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
  industriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  industryOption: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 8,
    borderWidth: 1,
  },
  selectedIndustry: {
    borderWidth: 1,
  },
  industryText: {
    fontSize: 14,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  selectedIndustryText: {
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