import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';
import {
  GraduationCap,
  Briefcase,
  Compass,
} from 'lucide-react-native';

import { useThemeContext } from '../../context/ThemeContext';
import { useOnboarding } from '../../context/OnboardingContext';
import GlassCard from '../../components/ui/GlassCard';
import GradientButton from '../../components/ui/GradientButton';
import ProgressBar from '../../components/ui/ProgressBar';

const { width } = Dimensions.get('window');

const USER_TYPES = [
  {
    id: 'adventurer',
    title: 'Adventurer',
    description: 'Take a quick personality test',
    icon: Compass,
    route: '/discovery',
  },
  {
    id: 'graduate',
    title: 'Graduate',
    description: 'Kickstart your career journey',
    icon: GraduationCap,
  },
  {
    id: 'professional',
    title: 'Professional',
    description: 'Level up your career path',
    icon: Briefcase,
  },
  {
    id: 'freelancer',
    title: 'Freelancer',
    description: 'Boost your earning potential',
    icon: Compass,
  },
];

// Style configuration for each user type
const STYLE_CONFIG = {
  adventurer: {
    gradient: ['#FF6B35', '#F7931E', '#FFD23F'], // Vibrant orange-to-yellow gradient
    iconColor: '#FFFFFF',
    glowColor: '#FF6B35',
    borderColor: '#FF6B35',
  },
  graduate: {
    gradient: ['#3B82F6', '#06B6D4', '#22D3EE'], // Academic blue-to-cyan gradient
    iconColor: '#FFFFFF',
    glowColor: '#3B82F6',
    borderColor: '#22D3EE',
  },
  professional: {
    gradient: ['#7C3AED', '#8B5CF6', '#A855F7'], // Deep violet-to-indigo gradient
    iconColor: '#FFFFFF',
    glowColor: '#7C3AED',
    borderColor: '#A855F7',
  },
  freelancer: {
    gradient: ['#14B8A6', '#10B981', '#059669'], // Teal-to-green gradient
    iconColor: '#FFFFFF',
    glowColor: '#14B8A6',
    borderColor: '#10B981',
  },
};

export default function OnboardingScreen() {
  const { theme } = useThemeContext();
  const { state, setUserType } = useOnboarding();
  const [selectedType, setSelectedType] = useState<string | null>(null);

  const handleContinue = () => {
    if (!selectedType) return;
    
    // Check if the selected type has a custom route
    const selectedUserType = USER_TYPES.find(type => type.id === selectedType);
    
    if (selectedUserType?.route) {
      setUserType('adventurer');
      router.push(selectedUserType.route);
    } else {
      setUserType(selectedType as 'graduate' | 'professional' | 'freelancer');
      router.push('/onboarding/personal-info');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <LinearGradient
        colors={[theme.colors.gradientStart, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 0.6 }}
        style={styles.headerGradient}
      />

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
            Welcome to BritePass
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
            Choose your journey and discover where your career can take you
          </Text>
        </Animated.View>

        <ProgressBar currentStep={1} totalSteps={4} />

        <Animated.View 
          entering={FadeInUp.delay(200).duration(600)}
          style={styles.optionsContainer}
        >
          {USER_TYPES.map((type, index) => {
            const styleConfig = STYLE_CONFIG[type.id as keyof typeof STYLE_CONFIG];
            const isSelected = selectedType === type.id;
            
            return (
              <Animated.View
                key={type.id}
                entering={FadeInUp.delay(300 + (index * 100)).duration(600)}
                style={styles.cardWrapper}
              >
                <GlassCard
                  style={[
                    styles.optionCard,
                    isSelected && {
                      borderColor: styleConfig.borderColor,
                      borderWidth: 2,
                      shadowColor: styleConfig.glowColor,
                      shadowOffset: { width: 0, height: 0 },
                      shadowOpacity: 0.3,
                      shadowRadius: 12,
                      elevation: 8,
                    }
                  ]}
                  onPress={() => setSelectedType(type.id)}
                >
                  {/* Animated background overlay for selected state */}
                  {isSelected && (
                    <Animated.View
                      entering={FadeInUp.duration(300)}
                      style={[
                        StyleSheet.absoluteFill,
                        {
                          backgroundColor: theme.isDark 
                            ? `${styleConfig.glowColor}15` 
                            : `${styleConfig.glowColor}10`,
                          borderRadius: 16,
                        }
                      ]}
                    />
                  )}
                  
                  <LinearGradient
                    colors={styleConfig.gradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[
                      styles.iconContainer,
                      {
                        shadowColor: styleConfig.glowColor,
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.3,
                        shadowRadius: 8,
                        elevation: 6,
                      }
                    ]}
                  >
                    <type.icon color={styleConfig.iconColor} size={28} />
                    
                    {/* Subtle sparkle effect for selected cards */}
                    {isSelected && (
                      <Animated.View
                        entering={FadeInUp.delay(200).duration(400)}
                        style={styles.sparkleOverlay}
                      >
                        <View style={[styles.sparkle, { backgroundColor: 'rgba(255,255,255,0.3)' }]} />
                        <View style={[styles.sparkle, styles.sparkle2, { backgroundColor: 'rgba(255,255,255,0.2)' }]} />
                      </Animated.View>
                    )}
                  </LinearGradient>
                  
                  <View style={styles.optionContent}>
                    <Text style={[
                      styles.optionTitle,
                      { color: isSelected ? styleConfig.borderColor : theme.colors.textPrimary }
                    ]}>
                      {type.title}
                    </Text>
                    <Text style={[
                      styles.optionDescription,
                      { color: isSelected ? theme.colors.textPrimary : theme.colors.textSecondary }
                    ]}>
                      {type.description}
                    </Text>
                  </View>
                </GlassCard>
              </Animated.View>
            );
          })}
        </Animated.View>

        <Animated.View 
          entering={FadeInUp.delay(300).duration(600)}
          style={styles.footer}
        >
          <GradientButton
            title="Continue"
            onPress={handleContinue}
            disabled={!selectedType}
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
  optionsContainer: {
    paddingHorizontal: 20,
    gap: 20,
  },
  cardWrapper: {
    width: '100%',
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 24,
    position: 'relative',
    overflow: 'hidden',
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
    position: 'relative',
  },
  sparkleOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sparkle: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    top: 8,
    right: 8,
  },
  sparkle2: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    top: 16,
    right: 16,
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 6,
    fontFamily: Platform.select({
      ios: 'Inter-Bold',
      android: 'Inter-Bold',
      default: 'Inter-Bold, sans-serif'
    }),
  },
  optionDescription: {
    fontSize: 15,
    lineHeight: 22,
    fontFamily: Platform.select({
      ios: 'Inter-Regular',
      android: 'Inter-Regular',
      default: 'Inter-Regular, sans-serif'
    }),
  },
  footer: {
    paddingHorizontal: 20,
    marginTop: 32,
  },
  button: {
    width: '100%',
  },
});