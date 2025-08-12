import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

import { useThemeContext } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { supabase } from '../lib/supabase';
import GlassCard from '../components/ui/GlassCard';
import GradientButton from '../components/ui/GradientButton';
import BackButton from '../components/ui/BackButton';

export default function ResetPasswordScreen() {
  const { theme } = useThemeContext();
  const toast = useToast();
  const params = useLocalSearchParams();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);

  const recoveryToken = params?.token || params?.code;

  useEffect(() => {
    const restoreSession = async () => {
      if (!recoveryToken) {
        toast.showToast('Invalid or missing reset token.', 'error');
        router.replace('/auth/sign-in');
        return;
      }

      try {
        const { error } = await supabase.auth.exchangeCodeForSession(recoveryToken);
        if (error) {
          toast.showToast('Reset link invalid or expired.', 'error');
          router.replace('/auth/sign-in');
          return;
        }

        setSessionReady(true);

      } catch (err) {
        toast.showToast('Could not restore session.', 'error');
        router.replace('/auth/sign-in');
      }
    };

    restoreSession();
  }, [recoveryToken]);

  const handleResetPassword = async () => {
    if (!sessionReady) {
      toast.showToast('Session not ready. Please reload the reset link.', 'error');
      return;
    }

    if (newPassword.length < 8) {
      toast.showToast('Password must be at least 8 characters.', 'warning');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.showToast('Passwords do not match.', 'warning');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) throw error;

      toast.showToast('Password reset successfully!', 'success');
      setTimeout(() => {
        router.replace('/auth/sign-in');
      }, 1500);

    } catch (error) {
      toast.showToast('Password reset failed. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const passwordsMatch = newPassword && confirmPassword && newPassword === confirmPassword;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <LinearGradient
        colors={[theme.colors.gradientStart, 'transparent']}
        style={styles.headerGradient}
      />

      <BackButton />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
            Reset Password
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Enter your new password below
          </Text>
        </View>

        {sessionReady ? (
          <GlassCard>
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.colors.textSecondary }]}>New Password</Text>
              <TextInput
                style={[styles.input, { color: 'white' }]}
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="New password"
                placeholderTextColor={theme.colors.placeholder}
                secureTextEntry
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Confirm Password</Text>
              <TextInput
                style={[styles.input, { color: 'white' }]}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirm password"
                placeholderTextColor={theme.colors.placeholder}
                secureTextEntry
              />

              {confirmPassword.length > 0 ? (
                <Text
                  style={{
                    marginTop: 8,
                    fontSize: 12,
                    color: passwordsMatch ? theme.colors.success : theme.colors.error
                  }}
                >
                  {passwordsMatch ? '✓ Passwords match' : '⚠️ Passwords do not match'}
                </Text>
              ) : null}
            </View>

            <GradientButton
              title={loading ? 'Resetting...' : 'Reset Password'}
              onPress={handleResetPassword}
              loading={loading}
              disabled={loading}
            />
          </GlassCard>
        ) : (
          <Text style={{ color: theme.colors.textSecondary, textAlign: 'center', marginTop: 40 }}>
            Verifying your reset link...
          </Text>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerGradient: { position: 'absolute', top: 0, left: 0, right: 0, height: 180 },
  scrollContent: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 40 },
  header: { marginBottom: 32 },
  title: { fontSize: 32, fontWeight: '700', marginBottom: 12, textAlign: 'center' },
  subtitle: { fontSize: 16, textAlign: 'center', marginBottom: 20 },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 14, marginBottom: 8 },
  input: {
    height: 48,
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
    backgroundColor: 'rgba(255,255,255,0.1)'
  }
});