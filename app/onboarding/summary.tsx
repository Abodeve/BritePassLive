import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  SafeAreaView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';
import { 
  GraduationCap, 
  MapPin, 
  Briefcase, 
  Code, 
  Brain,
  Building2, 
  Target,
  FileText,
  Check,
  ExternalLink,
} from 'lucide-react-native';

import { useThemeContext } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { useOnboarding } from '../../context/OnboardingContext';
import { useProfile } from '../../hooks/useProfile';
import { supabase } from '../../lib/supabase';
import GlassCard from '../../components/ui/GlassCard';
import GradientButton from '../../components/ui/GradientButton';
import ProgressBar from '../../components/ui/ProgressBar';
import BackButton from '../../components/ui/BackButton';
import degreeTypes from '../../data/degree-types.json';
import { Linking } from 'react-native';

export default function SummaryScreen() {
  const { theme } = useThemeContext();
  const toast = useToast();
  const { state } = useOnboarding();
  const params = useLocalSearchParams();
  const { saveProfile } = useProfile();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [consentGiven, setConsentGiven] = useState(false);

  // Parse profile data from params if available (for dev flow)
  const parsedProfileData = params.profileData ? JSON.parse(params.profileData as string) : null;
  
  // Use parsed data if available, otherwise use onboarding state
  const profileData = parsedProfileData || state;

  const getDomainName = (domainStr: string | undefined) => {
    if (!domainStr) return '';
    try {
      const domain = typeof domainStr === 'string' ? JSON.parse(domainStr) : domainStr;
      return domain.name || '';
    } catch {
      return domainStr;
    }
  };

  const getPersonalityTraits = () => {
    if (parsedProfileData) {
      return profileData.personalityTraits || [];
    }
    return Object.values(profileData.personalityTraits || {}).map(trait => 
      typeof trait === 'string' ? trait.charAt(0).toUpperCase() + trait.slice(1) : trait
    );
  };

  const getDegreeTypeLabel = (value: string) => {
    const degreeType = degreeTypes.types.find(t => t.value === value);
    return degreeType?.label || value;
  };

  const handleOpenPrivacyPolicy = () => {
    Linking.openURL('https://britepass.me/privacy');
  };

  const handleSignUp = async () => {
  if (!email || !password) {
    toast.showToast('Please enter email and password', 'warning');
    return;
  }

  if (!consentGiven) {
    toast.showToast('Please agree to the Terms & Privacy Policy', 'warning');
    return;
  }

  const resolvedProfileData = parsedProfileData || state || {};

  const firstName =
    resolvedProfileData?.personalInfo?.firstName ||
    resolvedProfileData?.firstName ||
    null;

  if (!firstName) {
    toast.showToast('First name is required', 'error');
    return;
  }

  try {
    setLoading(true);

    const { data: { user }, error: signUpError } = await supabase.auth.signUp({
      email: email.toLowerCase().trim(),
      password,
      options: {
        data: {
          first_name: firstName,
          last_name:
            resolvedProfileData?.personalInfo?.lastName ||
            resolvedProfileData?.lastName ||
            '',
        },
      },
    });

    if (signUpError) {
      if (signUpError.message.includes('already registered')) {
        toast.showToast('An account with this email already exists', 'error');
        return;
      }
      throw signUpError;
    }

    if (!user) throw new Error('Failed to create user');


    const consentTimestamp = new Date().toISOString();

    const finalProfileData = parsedProfileData
      ? {
          ...parsedProfileData,
          consent_given_at: consentTimestamp,
        }
      : {
          userType: resolvedProfileData.userType || '',
          firstName,
          lastName:
            resolvedProfileData?.personalInfo?.lastName ||
            resolvedProfileData?.lastName ||
            '',
          age:
            resolvedProfileData?.personalInfo?.age ||
            resolvedProfileData?.age ||
            '',
          gender:
            resolvedProfileData?.personalInfo?.gender ||
            resolvedProfileData?.gender ||
            '',
          city:
            resolvedProfileData?.personalInfo?.location?.city ||
            resolvedProfileData?.city ||
            '',
          country:
            resolvedProfileData?.personalInfo?.location?.country ||
            resolvedProfileData?.country ||
            '',
          degreeType:
            resolvedProfileData?.education?.degreeType ||
            resolvedProfileData?.degreeType ||
            '',
          fieldOfStudy:
            resolvedProfileData?.education?.field ||
            resolvedProfileData?.fieldOfStudy ||
            '',
          institution:
            resolvedProfileData?.education?.institution ||
            resolvedProfileData?.institution ||
            '',
          graduationYear:
            resolvedProfileData?.education?.graduationYear ||
            resolvedProfileData?.graduationYear ||
            '',
          industry: resolvedProfileData?.industry || '',
          domain:
            typeof resolvedProfileData?.domain === 'object'
              ? JSON.stringify(resolvedProfileData.domain)
              : resolvedProfileData?.domain || '',
          workPreference: resolvedProfileData?.workPreference || '',
          careerAspirations: resolvedProfileData?.careerAspirations || '',
          experiences:
            resolvedProfileData?.experiences ||
            resolvedProfileData?.experience ||
            [],
          skills:
            resolvedProfileData?.skills ||
            [
              ...(resolvedProfileData?.hardSkills || []).map((skill) => ({
                skill,
                type: 'hard',
              })),
              ...(resolvedProfileData?.softSkills || []).map((skill) => ({
                skill,
                type: 'soft',
              })),
            ],
          personalityTraits: resolvedProfileData?.personalityTraits || [],
          consent_given_at: consentTimestamp,
        };

    console.log('Summary Profile Data:', finalProfileData);

    router.push({
      pathname: '/onboarding/completion',
      params: { profileData: JSON.stringify(finalProfileData) },
    });
  } catch (error) {
    console.error('Signup error:', error);
    toast.showToast(
      error instanceof Error ? error.message : 'Failed to create profile',
      'error'
    );
  } finally {
    setLoading(false);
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
            Profile Summary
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
            Review your profile information
          </Text>
        </Animated.View>

        <ProgressBar currentStep={9} totalSteps={10} />

        <Animated.View 
          entering={FadeInUp.delay(200).duration(600)}
          style={styles.formContainer}
        >
          <GlassCard style={styles.summaryCard}>
            <View style={[styles.section, { borderBottomColor: theme.colors.divider }]}>
              <View style={styles.sectionHeader}>
                <MapPin color={theme.colors.gradientEnd} size={24} />
                <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Personal Information</Text>
              </View>
              <Text style={[styles.sectionContent, { color: theme.colors.textSecondary }]}>
                {profileData.personalInfo?.firstName || profileData.firstName} {profileData.personalInfo?.lastName || profileData.lastName}{'\n'}
                {profileData.personalInfo?.location?.city || profileData.city}, {profileData.personalInfo?.location?.country || profileData.country}
                {(profileData.personalInfo?.age || profileData.age) && `\nAge: ${profileData.personalInfo?.age || profileData.age}`}
                {(profileData.personalInfo?.gender || profileData.gender) && `\nGender: ${profileData.personalInfo?.gender || profileData.gender}`}
              </Text>
            </View>

            {(profileData.education || profileData.degreeType) && (
              <View style={[styles.section, { borderBottomColor: theme.colors.divider }]}>
                <View style={styles.sectionHeader}>
                  <GraduationCap color={theme.colors.gradientEnd} size={24} />
                  <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Education</Text>
                </View>
                <Text style={[styles.sectionContent, { color: theme.colors.textSecondary }]}>
                  {getDegreeTypeLabel(profileData.education?.degreeType || profileData.degreeType)} in {profileData.education?.field || profileData.fieldOfStudy}{'\n'}
                  {profileData.education?.institution || profileData.institution}{'\n'}
                  Class of {profileData.education?.graduationYear || profileData.graduationYear}
                </Text>
              </View>
            )}

            <View style={[styles.section, { borderBottomColor: theme.colors.divider }]}>
              <View style={styles.sectionHeader}>
                <Briefcase color={theme.colors.gradientEnd} size={24} />
                <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Career</Text>
              </View>
              <Text style={[styles.sectionContent, { color: theme.colors.textSecondary }]}>
                Industry: {profileData.industry}{'\n'}
                Domain: {getDomainName(typeof profileData.domain === 'object' ? JSON.stringify(profileData.domain) : profileData.domain)}
              </Text>
            </View>

            <View style={[styles.section, { borderBottomColor: theme.colors.divider }]}>
              <View style={styles.sectionHeader}>
                <Code color={theme.colors.gradientEnd} size={24} />
                <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Skills</Text>
              </View>
              <Text style={[styles.sectionContent, { color: theme.colors.textSecondary }]}>
                Hard Skills: {profileData.skills 
                  ? profileData.skills.filter(s => s.type === 'hard').map(s => s.skill).join(', ')
                  : (profileData.hardSkills || []).join(', ')}{'\n'}
                Soft Skills: {profileData.skills 
                  ? profileData.skills.filter(s => s.type === 'soft').map(s => s.skill).join(', ')
                  : (profileData.softSkills || []).join(', ')}
              </Text>
            </View>

            <View style={[styles.section, { borderBottomColor: theme.colors.divider }]}>
              <View style={styles.sectionHeader}>
                <Building2 color={theme.colors.gradientEnd} size={24} />
                <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Work Preferences</Text>
              </View>
              <Text style={[styles.sectionContent, { color: theme.colors.textSecondary }]}>
                Preferred Work Style: {profileData.workPreference}
              </Text>
            </View>

            <View style={[styles.section, { borderBottomColor: theme.colors.divider }]}>
              <View style={styles.sectionHeader}>
                <Target color={theme.colors.gradientEnd} size={24} />
                <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Career Aspirations</Text>
              </View>
              <Text style={[styles.sectionContent, { color: theme.colors.textSecondary }]}>
                {profileData.careerAspirations}
              </Text>
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Brain color={theme.colors.gradientEnd} size={24} />
                <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Personality Traits</Text>
              </View>
              <View style={styles.traitsContainer}>
                {getPersonalityTraits().map((trait, index) => (
                  <View 
                    key={index} 
                    style={[
                      styles.traitChip,
                      { 
                        backgroundColor: theme.isDark ? 'rgba(124, 58, 237, 0.1)' : 'rgba(124, 58, 237, 0.08)',
                        borderColor: theme.isDark ? 'rgba(124, 58, 237, 0.2)' : 'rgba(124, 58, 237, 0.15)',
                      }
                    ]}
                  >
                    <Text style={[styles.traitText, { color: theme.colors.gradientEnd }]}>{trait}</Text>
                  </View>
                ))}
              </View>
            </View>
          </GlassCard>

          <GlassCard style={styles.authCard}>
            <Text style={[styles.authTitle, { color: theme.colors.textPrimary }]}>Create Your Account</Text>
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Email</Text>
              <TextInput
                style={[
                  styles.input, 
                  { 
                    color: theme.colors.textPrimary,
                    backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                    borderColor: theme.colors.cardBorder,
                    borderWidth: 1,
                  }
                ]}
                value={email}
                onChangeText={setEmail}
                placeholder="Enter your email"
                placeholderTextColor={theme.colors.placeholder}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Password</Text>
              <TextInput
                style={[
                  styles.input, 
                  { 
                    color: theme.colors.textPrimary,
                    backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                    borderColor: theme.colors.cardBorder,
                    borderWidth: 1,
                  }
                ]}
                value={password}
                onChangeText={setPassword}
                placeholder="Create a password"
                placeholderTextColor={theme.colors.placeholder}
                secureTextEntry
                autoComplete="new-password"
              />
            </View>
          </GlassCard>

          <GlassCard style={styles.termsCard}>
            <View style={styles.sectionHeader}>
              <FileText color={theme.colors.gradientEnd} size={24} />
              <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Terms & Privacy</Text>
            </View>
            
            <TouchableOpacity 
              style={styles.consentRow}
              onPress={() => setConsentGiven(!consentGiven)}
              activeOpacity={0.7}
            >
              <View style={[
                styles.checkbox, 
                { 
                  borderColor: consentGiven ? theme.colors.gradientEnd : theme.colors.textSecondary,
                  backgroundColor: consentGiven ? theme.colors.gradientEnd : 'transparent' 
                }
              ]}>
                {consentGiven && <Check color="white" size={16} />}
              </View>
              <Text style={[styles.consentText, { color: theme.colors.textSecondary }]}>
                I agree to the Terms & Privacy Policy
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.privacyLink}
              onPress={handleOpenPrivacyPolicy}
            >
              <Text style={[styles.privacyLinkText, { color: theme.colors.gradientEnd }]}>
                View Privacy Policy
              </Text>
              <ExternalLink size={16} color={theme.colors.gradientEnd} />
            </TouchableOpacity>
          </GlassCard>
        </Animated.View>

        <Animated.View 
          entering={FadeInUp.delay(300).duration(600)}
          style={styles.footer}
        >
          <GradientButton
            title={loading ? "Creating Profile..." : "Let's Begin"}
            onPress={handleSignUp}
            style={styles.button}
            loading={loading}
            disabled={loading || !email || !password || !consentGiven}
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
    gap: 20,
  },
  summaryCard: {
    marginBottom: 0,
  },
  section: {
    marginBottom: 24,
    paddingBottom: 24,
    borderBottomWidth: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  sectionContent: {
    fontSize: 16,
    lineHeight: 24,
  },
  traitsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  traitChip: {
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
  },
  traitText: {
    fontSize: 14,
    fontWeight: '500',
  },
  authCard: {
    marginBottom: 0,
  },
  authTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    marginBottom: 8,
  },
  input: {
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  termsCard: {
    marginBottom: 0,
  },
  consentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  consentText: {
    fontSize: 16,
  },
  privacyLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  privacyLinkText: {
    fontSize: 14,
    fontWeight: '500',
  },
  footer: {
    paddingHorizontal: 20,
    marginTop: 32,
  },
  button: {
    width: '100%',
  },
});