import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ActivityIndicator,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Link, Sparkles, Camera } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { useThemeContext } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { useProfile } from '../../hooks/useProfile';
import CircularProgress from './CircularProgress';
import SectionCompletionBars from './SectionCompletionBars';
import GradientButton from './GradientButton';
import { supabase } from '../../lib/supabase';
import { uploadAvatarToSupabase } from '../../hooks/uploadAvatarToSupabase';
import Logo from '../../assets/images/logo.png';

export default function ProfileHeader() {
  const { theme } = useThemeContext();
  const toast = useToast();
  const { profile, isLoading, getProfile, saveProfile } = useProfile();
  const [uploading, setUploading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (profile?.id) {
        getProfile(profile.id, true); // force Supabase refresh
      }
    }, [profile?.id])
  );

  if (isLoading || !profile) {
    return (
      <LinearGradient
        colors={theme.isDark 
          ? ['rgba(25, 25, 112, 0.95)', 'rgba(138, 43, 226, 0.8)', 'transparent']
          : ['rgba(100, 116, 240, 0.5)', 'rgba(138, 116, 246, 0.3)', 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.headerGradient}
      >
        <View style={[styles.headerContent, styles.loadingContainer]}>
          <ActivityIndicator size="large" color={theme.colors.gradientEnd} />
        </View>
      </LinearGradient>
    );
  }

  const avatarSource = profile?.avatarUrl
    ? { uri: `${profile.avatarUrl}?t=${Date.now()}` }
    : Logo;

  const getDomainName = () => {
    try {
      if (!profile.domain) return 'Role not set';
      const parsed =
        typeof profile.domain === 'string'
          ? JSON.parse(profile.domain)
          : profile.domain;
      return parsed.name || parsed || 'Role not set';
    } catch {
      return profile.domain || 'Role not set';
    }
  };

  const hardSkills = profile.skills?.filter((s) => s.type === 'hard') || [];
  const softSkills = profile.skills?.filter((s) => s.type === 'soft') || [];

  const isSkillsComplete = hardSkills.length >= 3 && softSkills.length >= 3;
  const isExperienceComplete =
    profile.experiences?.some(
      (exp) => exp.title?.trim() && exp.company?.trim() && exp.startYear
    ) || false;

  const isEducationComplete = !!(
    profile.degreeType &&
    profile.fieldOfStudy?.trim() &&
    profile.institution?.trim()
  );

  const isPersonalityComplete =
    Array.isArray(profile.personalityTraits) &&
    profile.personalityTraits.length >= 3;

  const PROFILE_SECTIONS = [
    { name: 'Skills', progress: isSkillsComplete ? 100 : 0 },
    { name: 'Experience', progress: isExperienceComplete ? 100 : 0 },
    { name: 'Education', progress: isEducationComplete ? 100 : 0 },
    { name: 'Personality', progress: isPersonalityComplete ? 100 : 0 },
  ];

  const completedCount = PROFILE_SECTIONS.filter((s) => s.progress === 100).length;
  const overallStrength = (completedCount / PROFILE_SECTIONS.length) * 100;
  const remainingSteps = PROFILE_SECTIONS.length - completedCount;

  const handleEditProfile = () => {
    router.push('/edit-profile');
  };

  const handleAvatarUpload = async (result: ImagePicker.ImagePickerResult) => {
    try {
      if (result.canceled || !result.assets?.length) {
        console.log('[Avatar] No image selected');
        return;
      }

      const img = result.assets[0].uri;
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error('Not authenticated');

      const filePath = `${user.id}.jpeg`;
      const publicUrl = await uploadAvatarToSupabase(img, filePath);

      await saveProfile({ ...profile, avatarUrl: publicUrl });
      await getProfile(user.id, true);
      toast.showToast('Avatar updated successfully', 'success');
    } catch (err) {
      console.error('[Avatar] Upload error:', err);
      toast.showToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleAvatarPress = async () => {
    if (uploading) return;

    if (Platform.OS === 'web') {
      try {
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
        });

        if (!result || result.canceled) {
          console.log('[Avatar] Web image selection was cancelled');
          return;
        }

        setUploading(true);
        await handleAvatarUpload(result);
      } catch (err) {
        console.error('[Avatar] Web upload error:', err);
        toast.showToast('Upload failed', 'error');
      } finally {
        setUploading(false);
      }
      return;
    }

    // Mobile (iOS/Android): show action sheet
    Alert.alert('Update Avatar', 'Choose an option', [
      {
        text: 'Take Photo',
        onPress: async () => {
          setUploading(true);
          try {
            const permission = await ImagePicker.requestCameraPermissionsAsync();
            if (permission.status !== 'granted') {
              toast.showToast('Camera permission is required', 'error');
              return;
            }

            const result = await ImagePicker.launchCameraAsync({
              mediaTypes: ['images'],
              allowsEditing: true,
              aspect: [1, 1],
              quality: 0.8,
            });

            await handleAvatarUpload(result);
          } catch (err) {
            console.error('[Avatar] Camera error:', err);
            toast.showToast('Camera error', 'error');
          } finally {
            setUploading(false);
          }
        },
      },
      {
        text: 'Choose from Library',
        onPress: async () => {
          setUploading(true);
          try {
            const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (permission.status !== 'granted') {
              toast.showToast('Media library permission required', 'error');
              return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ['images'],
              allowsEditing: true,
              aspect: [1, 1],
              quality: 0.8,
            });

            await handleAvatarUpload(result);
          } catch (err) {
            console.error('[Avatar] Library error:', err);
            toast.showToast('Media library error', 'error');
          } finally {
            setUploading(false);
          }
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };
  
  return (
    <LinearGradient
      colors={theme.isDark 
        ? ['rgba(25, 25, 112, 0.95)', 'rgba(138, 43, 226, 0.8)', 'transparent']
        : ['rgba(100, 116, 240, 0.5)', 'rgba(138, 116, 246, 0.3)', 'transparent']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.headerGradient}
    >
      <View style={styles.headerContent}>
        <TouchableOpacity
          style={styles.avatarContainer}
          onPress={handleAvatarPress}
          disabled={uploading}
        >
          <LinearGradient
            colors={
              profile?.avatarUrl
                ? [theme.colors.gradientStart, theme.colors.gradientEnd]
                : [theme.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)', theme.isDark ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.025)']
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.avatarBorder}
          >
            {uploading ? (
              <View style={styles.avatarLoadingContainer}>
                <ActivityIndicator size="large" color={theme.colors.gradientEnd} />
              </View>
            ) : (
              <>
                <Image source={avatarSource} style={styles.avatar} />
                <View style={styles.cameraIconContainer}>
                  <Camera size={16} color="#FFFFFF" />
                </View>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.profileInfo}>
          <Text style={[styles.name, { color: theme.isDark ? '#FFFFFF' : theme.colors.textPrimary }]}>
            {profile.firstName} {profile.lastName}
          </Text>
          <Text style={[styles.jobTitle, { color: theme.isDark ? '#FFFFFF' : theme.colors.textPrimary, opacity: 0.9 }]}>
            {getDomainName()}
          </Text>
          <Text style={[styles.location, { color: theme.isDark ? '#FFFFFF' : theme.colors.textPrimary, opacity: 0.8 }]}>
            {profile.city && profile.country
              ? `${profile.city}, ${profile.country}`
              : 'Location not set'}
          </Text>
          <View style={styles.emailContainer}>
            <Text style={[styles.email, { color: theme.colors.textSecondary }]}>{profile.email}</Text>
            <Link size={16} color={theme.colors.textSecondary} />
          </View>
        </View>

        <View style={[styles.levelBadge, { 
          backgroundColor: theme.isDark 
            ? 'rgba(34, 211, 238, 0.1)' 
            : 'rgba(34, 211, 238, 0.15)'
        }]}>
          <Sparkles size={16} color={theme.colors.gradientEnd} />
          <Text style={[styles.levelText, { color: theme.colors.gradientEnd }]}>
            {(profile.level || 'Free').charAt(0).toUpperCase() + (profile.level || 'free').slice(1)} Level
          </Text>
        </View>

        <View style={styles.strengthSection}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Profile Strength</Text>
          <View style={styles.strengthContainer}>
            <View style={styles.progressSection}>
              <SectionCompletionBars sections={PROFILE_SECTIONS} />
            </View>
            <View style={styles.circularProgressContainer}>
              <CircularProgress progress={Math.round(overallStrength)} size={120} showLabel={true} />
            </View>
          </View>
        </View>

        {remainingSteps > 0 && (
          <Text style={[styles.motivationText, { color: theme.colors.textSecondary }]}>
            You're {remainingSteps} {remainingSteps === 1 ? 'step' : 'steps'} away from unlocking your full profile potential.
          </Text>
        )}

        <GradientButton
          title="Complete Profile"
          onPress={handleEditProfile}
          style={styles.completeButton}
        />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 200,
  },
  headerGradient: {
    paddingTop: 60,
    paddingBottom: 40,
  },
  headerContent: {
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  avatarContainer: {
    marginBottom: 16,
    position: 'relative',
  },
  avatarBorder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    padding: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 48,
  },
  avatarLoadingContainer: {
    width: '100%',
    height: '100%',
    borderRadius: 48,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraIconContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: 'rgba(34, 211, 238, 0.8)',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  profileInfo: {
    alignItems: 'center',
    marginBottom: 16,
  },
  name: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  jobTitle: {
    fontSize: 20,
    marginBottom: 4,
    textAlign: 'center',
  },
  location: {
    fontSize: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  emailContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  email: {
    fontSize: 14,
  },
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    marginBottom: 24,
    gap: 6,
  },
  levelText: {
    fontSize: 14,
    fontWeight: '600',
  },
  strengthSection: {
    width: '100%',
    marginVertical: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'left',
  },
  strengthContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    width: '100%',
  },
  progressSection: {
    flex: 1,
  },
  circularProgressContainer: {
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  motivationText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  completeButton: {
    width: '100%',
    maxWidth: 300,
  },
});