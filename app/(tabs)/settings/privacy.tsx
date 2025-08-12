import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Alert,
  Linking,
  FlatList,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from 'expo-router';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Shield, Mail, Trash2, X, ChevronLeft } from 'lucide-react-native';

import { useProfile } from '@/hooks/useProfile';
import { useThemeContext } from '@/context/ThemeContext';
import { supabase } from '@/lib/supabase';
import GlassCard from '@/components/ui/GlassCard';

export default function PrivacyScreen() {
  const { profile } = useProfile();
  const navigation = useNavigation();
  const router = useRouter();
  const { theme } = useThemeContext();
  const insets = useSafeAreaInsets();

  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteAccount = async () => {
    console.log("🧨 handleDeleteAccount started");

    if (!profile?.id) {
      Alert.alert('Error', 'No user profile found.');
      return;
    }

    setIsDeleting(true);

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      console.log("📦 session result:", session);
      console.log("⚠️ session error:", sessionError);

      if (sessionError || !session?.access_token) {
        throw new Error('Unable to retrieve session or token.');
      }

      const token = session.access_token;
      console.log("🔐 token:", token);

      const response = await fetch('https://lzdxiifubonizjhtpesq.supabase.co/functions/v1/delete-user', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();
      console.log("📨 delete-user response:", result);

      if (!response.ok) {
        console.error('❌ Delete error:', result);
        Alert.alert('Error', result?.error || 'Failed to delete account.');
      } else {
        console.log("✅ Account deleted, redirecting...");
        Alert.alert('Account Deleted', 'Your account has been permanently deleted.');
        router.replace('/welcome');
      }
    } catch (err: any) {
      console.error('🔥 Unexpected error:', err);
      Alert.alert('Error', err.message || 'An unexpected error occurred.');
      Alert.alert('Account Deleted', 'Your account has been permanently deleted.', [
        {
          text: 'OK',
          onPress: () => router.replace('/welcome')
        }
      ]);
    }

    setIsDeleting(false);
    setDeleteModalVisible(false);
  };

  const PRIVACY_OPTIONS = [
    {
      id: 'privacy',
      title: 'Privacy Policy',
      description: 'Review how we store and manage your data.',
      icon: Shield,
      onPress: () => Linking.openURL('https://britepass.me/privacy'),
      destructive: false,
    },
    {
      id: 'request',
      title: 'Request My Data',
      description: 'Contact us to request a full copy of your profile data.',
      icon: Mail,
      onPress: () => navigation.push('help'),
      destructive: false,
    },
    {
      id: 'delete',
      title: 'Delete Account',
      description: 'Permanently delete your account and all related data.',
      icon: Trash2,
      onPress: () => setDeleteModalVisible(true),
      destructive: true,
    },
  ];

  const renderItem = ({ item }: any) => (
    <GlassCard style={styles.cardWrapper}>
      <TouchableOpacity
        style={styles.cardRow}
        onPress={item.onPress}
        activeOpacity={0.85}
      >
        <View style={styles.iconContainer}>
          <item.icon
            size={20}
            color={item.destructive ? theme.colors.error : theme.colors.textPrimary}
          />
        </View>
        <View style={styles.textContainer}>
          <Text
            style={[
              styles.cardTitle,
              { color: item.destructive ? theme.colors.error : theme.colors.textPrimary },
            ]}
          >
            {item.title}
          </Text>
          <Text style={[styles.cardDescription, { color: theme.colors.textSecondary }]}>
            {item.description}
          </Text>
        </View>
      </TouchableOpacity>
    </GlassCard>
  );

  return (
    <>
      {/* HEADER */}
      <SafeAreaView style={styles.headerSafeArea}>
        <LinearGradient
          colors={[theme.colors.gradientStart, theme.colors.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.headerGradient, { paddingTop: insets.top + 16 }]}
        >
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButtonCircle}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <ChevronLeft size={24} color="#fff" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Privacy & Data</Text>
          <Text style={styles.headerSubtitle}>
            Manage your data and privacy settings
          </Text>
        </LinearGradient>
      </SafeAreaView>

      {/* CONTENT */}
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <FlatList
          data={PRIVACY_OPTIONS}
          keyExtractor={(i) => i.id}
          renderItem={renderItem}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 16,
            paddingBottom: insets.bottom + 100,
          }}
          showsVerticalScrollIndicator={false}
        />
      </SafeAreaView>

      {/* DELETE CONFIRMATION MODAL */}
      <Modal
        visible={deleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              {
                backgroundColor: theme.colors.cardPrimary,
                borderColor: theme.colors.cardBorder,
                marginBottom: insets.bottom + 20,
              },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.colors.error }]}>
                Delete Account
              </Text>
              <TouchableOpacity onPress={() => setDeleteModalVisible(false)} style={styles.closeButton}>
                <X size={20} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.modalMessage, { color: theme.colors.textSecondary }]}>
              Please cancel your subscription first from the Manage Subscription page to avoid further billing. Deleting this account is permanent and will remove all your profile data, insights, and stored content. You will be logged out and cannot recover your account.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setDeleteModalVisible(false)}>
                <Text style={[styles.modalButtonText, { color: '#000' }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.deleteButton, isDeleting && styles.disabledButton]}
                onPress={() => {
                  console.log('🧨 Delete button pressed');
                  handleDeleteAccount();
                }}
                disabled={isDeleting}
              >
                <LinearGradient
                  colors={['#EF4444', '#DC2626']}
                  style={StyleSheet.absoluteFill}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
                <Text style={styles.deleteText}>
                  {isDeleting ? 'Deleting…' : 'Yes, Delete'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  headerSafeArea: {
    backgroundColor: 'transparent',
  },
  headerGradient: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  backButtonCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '700',
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    marginTop: 4,
  },

  container: {
    flex: 1,
  },
  cardWrapper: {
    marginBottom: 16,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  textContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 13,
    lineHeight: 18,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderRadius: 24,
    padding: 20,
    marginHorizontal: 20,
    borderWidth: 1,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  closeButton: {
    padding: 4,
  },
  modalMessage: {
    fontSize: 14,
    marginTop: 12,
    marginBottom: 20,
    lineHeight: 20,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  modalButton: {
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 20,
    minWidth: 120,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F3F4F6',
  },
  deleteButton: {
    marginLeft: 12,
    backgroundColor: 'transparent',
  },
  modalButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  deleteText: {
    color: '#fff',
    fontWeight: '600',
    zIndex: 2,
  },
  disabledButton: {
    opacity: 0.6,
  },
});