import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Platform,
  Image,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  useFonts,
  Inter_400Regular,
  Inter_700Bold,
  Inter_300Light,
} from '@expo-google-fonts/inter';
import * as SplashScreen from 'expo-splash-screen';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  withDelay,
  Easing,
} from 'react-native-reanimated';

import { useTheme } from '../context/ThemeContext';
import { OnboardingProvider } from '../context/OnboardingContext';
import Logo from '../components/ui/Logo';
import GradientButton from '../components/ui/GradientButton';

const { width, height } = Dimensions.get('window');

function WelcomeScreenContent() {
  const theme = useTheme();
  const [fontsLoaded, fontError] = useFonts({
    'Inter-Light': Inter_300Light,
    'Inter-Regular': Inter_400Regular,
    'Inter-Bold': Inter_700Bold,
  });

  const [showButtons, setShowButtons] = useState(false);

  const logoScale = useSharedValue(0.8);
  const logoOpacity = useSharedValue(0);
  const taglineOpacity = useSharedValue(0);
  const buttonsOpacity = useSharedValue(0);

  const triggerDevUserFlow = () => {
   

    const profileData = {
      userType: "professional",
      firstName: "Mia",
      lastName: "Wallace",
      age: "34",
      gender: "female",
      city: "Barcelona",
      country: "Spain",
      degreeType: "masters_degree",
      fieldOfStudy: "Interaction Design",
      institution: "Elisava Barcelona School of Design and Engineering",
      graduationYear: "2014",
      industry: "Technology",
      domain: {
        name: "Artificial Intelligence",
        key: "Artificial Intelligence",
        industry: "Technology"
      },
      workPreference: "hybrid",
      careerAspirations: "To become a head of design and mentor the next generation of user-focused creators.",
      experiences: [
        {
          title: "Lead Product Designer",
          company: "Novus UI",
          startYear: 2019,
          endYear: 2024,
          description: "Oversaw design strategy across mobile and desktop products, mentored junior designers, and led discovery workshops with clients."
        },
        {
          title: "UX Designer",
          company: "CreativeMatter",
          startYear: 2015,
          endYear: 2019,
          description: "Developed user journeys, conducted research, and built prototypes for global e-commerce clients."
        }
      ],
      skills: [
        { skill: "Machine Learning", type: "hard" },
        { skill: "Deep Learning", type: "hard" },
        { skill: "TensorFlow", type: "hard" },
        { skill: "Problem Solving", type: "soft" },
        { skill: "Communication", type: "soft" },
        { skill: "Leadership", type: "soft" }
      ],
      personalityTraits: ["Creative", "Empathetic", "Visionary", "Collaborative"]
    };

    router.push({
    pathname: '/onboarding/summary',
    params: { profileData: JSON.stringify(profileData) }
  });
};
  
  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
      logoOpacity.value = withTiming(1, { duration: 1000 });
      logoScale.value = withSequence(
        withTiming(1.1, { duration: 800 }),
        withTiming(1, { duration: 400 })
      );
      taglineOpacity.value = withDelay(800, withTiming(1, { duration: 1000 }));
      buttonsOpacity.value = withDelay(1600, withTiming(1, { duration: 800 }));
      setShowButtons(true);
    }
  }, [fontsLoaded, fontError]);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
  }));

  const buttonsStyle = useAnimatedStyle(() => ({
    opacity: buttonsOpacity.value,
  }));

  const handleGetStarted = () => {
    router.push('/onboarding');
  };

  const handleSignIn = () => {
    router.push('/auth/sign-in');
  };

 const handleLogoTap = () => {
  const profileData = {
    userType: "professional",
    firstName: "Mia",
    lastName: "Wallace",
    age: "34",
    gender: "female",
    city: "Barcelona",
    country: "Spain",
    degreeType: "masters_degree",
    fieldOfStudy: "Interaction Design",
    institution: "Elisava Barcelona School of Design and Engineering",
    graduationYear: "2014",
    industry: "Technology",
    domain: {
      name: "Artificial Intelligence",
      key: "Artificial Intelligence",
      industry: "Technology"
    },
    workPreference: "hybrid",
    careerAspirations: "To become a head of design and mentor the next generation of user-focused creators.",
    experiences: [
      {
        title: "Lead Product Designer",
        company: "Novus UI",
        startYear: 2019,
        endYear: 2024,
        description: "Oversaw design strategy across mobile and desktop products, mentored junior designers, and led discovery workshops with clients."
      },
      {
        title: "UX Designer",
        company: "CreativeMatter",
        startYear: 2015,
        endYear: 2019,
        description: "Developed user journeys, conducted research, and built prototypes for global e-commerce clients."
      }
    ],
    skills: [
      { skill: "Machine Learning", type: "hard" },
      { skill: "Deep Learning", type: "hard" },
      { skill: "TensorFlow", type: "hard" },
      { skill: "Problem Solving", type: "soft" },
      { skill: "Communication", type: "soft" },
      { skill: "Leadership", type: "soft" }
    ],
    personalityTraits: ["Creative", "Empathetic", "Visionary", "Collaborative"]
  };

  router.push({
    pathname: '/onboarding/summary',
    params: { profileData: JSON.stringify(profileData) }
  });
};
  
  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient
        colors={theme.isDark ? ['#191970', '#8A2BE2', '#000000'] : ['#E6E9FF', '#D4BFFF', '#F8F9FF']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.content}>
        <Animated.View style={[styles.logoContainer, logoStyle]}>
          <TouchableOpacity onPress={handleLogoTap} activeOpacity={0.7}>
            <Logo size={150} animated />
          </TouchableOpacity>
          <Text style={[styles.appTitle, { color: theme.colors.textPrimary }]}>BritePass</Text>
        </Animated.View>

        <Animated.View style={[styles.taglineContainer, taglineStyle]}>
          <Text style={[styles.tagline, { color: theme.colors.gradientEnd }]}>Find Your Future</Text>
        </Animated.View>

        <Animated.View style={[styles.buttonContainer, buttonsStyle]}>
          {showButtons && (
            <>
              <GradientButton
                title="Get Started"
                onPress={handleGetStarted}
                style={styles.button}
                gradientColors={['#7C3AED', '#22D3EE']}
              />
              <GradientButton
                title="Sign In"
                onPress={handleSignIn}
                style={[styles.button, { marginTop: 16 }]}
                gradientColors={['#22D3EE', '#7C3AED']}
              />
            </>
          )}
        </Animated.View>
      </View>
    </View>
  );
}

export default function WelcomeScreen() {
  return (
    <OnboardingProvider>
      <WelcomeScreenContent />
    </OnboardingProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  appTitle: {
    fontSize: 42,
    fontWeight: '700',
    marginTop: 24,
    fontFamily: Platform.OS === 'ios' || Platform.OS === 'android' ? 'Inter-Bold' : 'Inter-Bold, system-ui, sans-serif',
  },
  taglineContainer: {
    marginBottom: 60,
  },
  tagline: {
    fontSize: 24,
    fontWeight: '300',
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' || Platform.OS === 'android' ? 'Inter-Light' : 'Inter-Light, system-ui, sans-serif',
  },
  buttonContainer: {
    width: '100%',
    maxWidth: 300,
  },
  button: {
    height: 56,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});