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
import { getIndustryDomains } from '../../lib/skills';
import GlassCard from '../../components/ui/GlassCard';
import GradientButton from '../../components/ui/GradientButton';
import ProgressBar from '../../components/ui/ProgressBar';
import BackButton from '../../components/ui/BackButton';

export default function DomainScreen() {
  const { theme } = useThemeContext();
  const { state, setDomain } = useOnboarding();
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);

  const availableDomains = getIndustryDomains(state.industry);

  const handleContinue = () => {
    if (!selectedDomain) {
      console.log('[handleContinue] No domain selected');
      return;
    }

    const domainObj = availableDomains.find(d => d.name === selectedDomain);
    if (!domainObj) {
      console.log('[handleContinue] Domain object not found for:', selectedDomain);
      return;
    }

    const domainPayload = {
      name: domainObj.name,
      key: domainObj.key || domainObj.name,
      industry: state.industry,
    };

    console.log('[handleContinue] Saving clean domain object to state:', domainPayload);
    setDomain(JSON.stringify(domainPayload)); // ✅ Save clean structured object without skills
    router.push('/onboarding/skills');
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
            Domain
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
            Select your specific domain of expertise
          </Text>
        </Animated.View>

        <ProgressBar currentStep={5} totalSteps={10} />

        <Animated.View 
          entering={FadeInUp.delay(200).duration(600)}
          style={styles.formContainer}
        >
          <GlassCard>
            <View style={styles.domainsGrid}>
              {availableDomains.map((domain) => (
                <TouchableOpacity
                  key={domain.name}
                  style={[
                    styles.domainOption,
                    { borderColor: selectedDomain === domain.name ? theme.colors.gradientEnd : 'transparent' },
                  ]}
                  onPress={() => setSelectedDomain(domain.name)}
                >
                  <LinearGradient
                    colors={selectedDomain === domain.name 
                      ? [theme.colors.gradientStart, theme.colors.gradientEnd]
                      : [theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)', theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={StyleSheet.absoluteFill}
                  />
                  <Text style={[
                    styles.domainText,
                    { color: selectedDomain === domain.name ? '#FFFFFF' : theme.colors.textSecondary },
                    selectedDomain === domain.name && styles.selectedDomainText,
                  ]}>
                    {domain.name}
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
            disabled={!selectedDomain}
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
  domainsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  domainOption: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 8,
    borderWidth: 1,
  },
  selectedDomain: {
    borderColor: '#22D3EE',
    borderWidth: 1,
  },
  domainText: {
    fontSize: 14,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  selectedDomainText: {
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