import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { useTheme } from '../../context/ThemeContext';
import GradientButton from '../../components/ui/GradientButton';
import Logo from '../../components/ui/Logo';

export default function AuthEntryScreen() {
  const theme = useTheme();

  const handleSignIn = () => {
    router.push('/auth/sign-in');
  };

  const handleSignUp = () => {
    router.push('/auth/sign-up');
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[theme.colors.gradientStart, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 0.6 }}
        style={styles.headerGradient}
      />

      <Animated.View entering={FadeIn.delay(100).duration(600)} style={styles.content}>
        <View style={styles.logoContainer}>
          <Animated.View entering={FadeInDown.delay(100).duration(800)}>
            <Logo size={120} animated />
          </Animated.View>
          <Text style={[styles.appTitle, { fontFamily: 'Inter-Bold' }]}>
            BritePass
          </Text>
        </View>

        <Animated.View entering={FadeInDown.delay(200).duration(600)} style={styles.buttonContainer}>
          <GradientButton title="Sign In" onPress={handleSignIn} style={styles.button} />
          <GradientButton title="Create Account" onPress={handleSignUp} style={[styles.button, styles.buttonSpacing]} />
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  headerGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 180,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 48,
  },
  appTitle: {
    fontSize: 36,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 16,
  },
  buttonContainer: {
    width: '100%',
    maxWidth: 320,
  },
  button: {
    height: 56,
  },
  buttonSpacing: {
    marginTop: 16,
  },
});