import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeIn,
  FadeInDown,
} from 'react-native-reanimated';
import { ChevronLeft } from 'lucide-react-native';

import { useThemeContext } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { supabase } from '../../lib/supabase';
import GlassCard from '../../components/ui/GlassCard';
import GradientButton from '../../components/ui/GradientButton';

export default function SignInScreen() {
  const { theme } = useThemeContext();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);

  const handleSignIn = async () => {
    if (!email || !password) {
      toast.showToast('Please fill in all fields', 'warning');
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        if (error.message === 'Invalid login credentials') {
          toast.showToast('Invalid email or password', 'error');
        } else {
          toast.showToast(error.message, 'error');
        }
        return;
      }

      if (data.user) {
        router.replace('/(tabs)/home');
      }
    } catch (error) {
      toast.showToast('An unexpected error occurred', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
  if (!email) {
    toast.showToast('Please enter your email to reset password', 'warning');
    return;
  }

  try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: 'https://app.britepass.me/reset-password',  // Critical: must match your SPA route
      });

    if (error) {
      toast.showToast(error.message, 'error');
    } else {
      toast.showToast('Password reset email sent. Check your inbox.', 'success');
    }
  } catch (err) {
    toast.showToast('Something went wrong. Please try again.', 'error');
  }
};

 const handleSignUp = () => {
  router.push('/');
};
  
  const handleBack = () => {
    router.push('/');
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <LinearGradient
        colors={[theme.colors.gradientStart, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 0.6 }}
        style={styles.headerGradient}
      />

      <TouchableOpacity 
        onPress={handleBack}
        style={[
          styles.backButton,
          { backgroundColor: `${theme.colors.cardPrimary}88` }
        ]}
      >
        <ChevronLeft color={theme.colors.textPrimary} size={24} />
      </TouchableOpacity>

      <Animated.View 
        entering={FadeIn.delay(100).duration(600)}
        style={styles.content}
      >
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
          Welcome Back
        </Text>

        <Animated.View 
          entering={FadeInDown.delay(200).duration(600)}
          style={styles.formContainer}
        >
          <GlassCard>
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Email</Text>
              <TextInput
                style={[
                  styles.input,
                  focusedInput === 'email' && [
                    styles.inputFocused,
                    { borderColor: theme.colors.gradientEnd }
                  ],
                  { 
                    color: theme.colors.textPrimary,
                    backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)'
                  }
                ]}
                value={email}
                onChangeText={setEmail}
                onFocus={() => setFocusedInput('email')}
                onBlur={() => setFocusedInput(null)}
                placeholder="Enter your email"
                placeholderTextColor={theme.colors.placeholder}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
                textContentType="emailAddress"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Password</Text>
              <TextInput
                style={[
                  styles.input,
                  focusedInput === 'password' && [
                    styles.inputFocused,
                    { borderColor: theme.colors.gradientEnd }
                  ],
                  { 
                    color: theme.colors.textPrimary,
                    backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)'
                  }
                ]}
                value={password}
                onChangeText={setPassword}
                onFocus={() => setFocusedInput('password')}
                onBlur={() => setFocusedInput(null)}
                placeholder="Enter your password"
                placeholderTextColor={theme.colors.placeholder}
                secureTextEntry
                autoComplete="password"
                textContentType="password"
              />
            </View>

            <TouchableOpacity
              onPress={handleForgotPassword}
              style={styles.forgotPasswordContainer}
            >
              <Text style={[styles.forgotPasswordText, { color: theme.colors.gradientEnd }]}>
                Forgot Password?
              </Text>
            </TouchableOpacity>

            <GradientButton
              title="Sign In"
              onPress={handleSignIn}
              style={styles.button}
              loading={loading}
            />

            <TouchableOpacity
              onPress={handleSignUp}
              style={styles.signUpContainer}
            >
              <Text style={[styles.signUpText, { color: theme.colors.textSecondary }]}>
                Don't have an account? <Text style={[styles.signUpLink, { color: theme.colors.gradientEnd }]}>Start Onboarding</Text>
              </Text>
            </TouchableOpacity>
          </GlassCard>
        </Animated.View>
      </Animated.View>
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
  backButton: {
    position: 'absolute',
    top: 48,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 32,
    textAlign: 'center',
    fontFamily: Platform.select({
      ios: 'Inter-Bold',
      android: 'Inter-Bold',
      default: 'Inter-Bold, sans-serif'
    }),
  },
  formContainer: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    marginBottom: 8,
    fontFamily: Platform.select({
      ios: 'Inter-Regular',
      android: 'Inter-Regular',
      default: 'Inter-Regular, sans-serif'
    }),
  },
  input: {
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  inputFocused: {
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  forgotPasswordContainer: {
    alignItems: 'flex-end',
    marginBottom: 24,
  },
  forgotPasswordText: {
    fontSize: 14,
    fontFamily: Platform.select({
      ios: 'Inter-Regular',
      android: 'Inter-Regular',
      default: 'Inter-Regular, sans-serif'
    }),
  },
  button: {
    height: 48,
    marginBottom: 16,
  },
  signUpContainer: {
    alignItems: 'center',
  },
  signUpText: {
    fontSize: 14,
    fontFamily: Platform.select({
      ios: 'Inter-Regular',
      android: 'Inter-Regular',
      default: 'Inter-Regular, sans-serif'
    }),
  },
  signUpLink: {
    fontWeight: '600',
    fontFamily: Platform.select({
      ios: 'Inter-Bold',
      android: 'Inter-Bold',
      default: 'Inter-Bold, sans-serif'
    }),
  },
});