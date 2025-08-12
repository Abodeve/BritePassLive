import React, { useState, useEffect } from 'react';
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
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';
import { 
  X, 
  Mail, 
  Plus, 
  Brain,
  User,
  GraduationCap,
  Briefcase,
  Code,
  Building2,
  Target,
} from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';
import { useProfile } from '@/hooks/useProfile';
import { useGeoData } from '@/hooks/useGeoData';
import { supabase } from '@/lib/supabase';
import { getIndustryDomains, DomainData } from '@/lib/skills';
import GlassCard from '@/components/ui/GlassCard';
import GradientButton from '@/components/ui/GradientButton';
import Dropdown from '@/components/ui/Dropdown';
import SkillsSelector from '@/components/ui/SkillsSelector';
import BackButton from '@/components/ui/BackButton';
import Tooltip from '@/components/ui/Tooltip';

import degreeTypes from '@/data/degree-types.json';
import industrySkills from '@/data/industry-skills.json';
const GENDER_OPTIONS = [
  { label: 'Male', value: 'male' },
  { label: 'Female', value: 'female' },
  { label: 'Non-binary', value: 'non-binary' },
  { label: 'Other', value: 'other' },
  { label: 'Prefer not to say', value: 'prefer-not' },
];

const WORK_PREFERENCES = [
  { label: 'Remote', value: 'remote' },
  { label: 'Hybrid', value: 'hybrid' },
  { label: 'On-site', value: 'onsite' },
];

const USER_TYPES = [
  { label: 'Graduate', value: 'graduate' },
  { label: 'Professional', value: 'professional' },
  { label: 'Explorer', value: 'explorer' },
];

const INDUSTRIES = Object.keys(industrySkills).map((industry) => ({
  label: industry,
  value: industry,
}));

interface Experience {
  title: string;
  company: string;
  startYear?: number;
  endYear?: number;
  description?: string;
}

export default function EditProfileScreen() {
  const theme = useTheme();
  const toast = useToast();
  const { profile, loading: profileLoading, getProfile, saveProfile } = useProfile();
  const { 
    fetchInitialCountries,
    searchCountries,
    fetchCities,
    searchCities,
    isLoadingCountries,
    isLoadingCities 
  } = useGeoData();
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [countryOptions, setCountryOptions] = useState<{ label: string, value: string }[]>([]);
  const [cityOptions, setCityOptions] = useState<{ label: string, value: string }[]>([]);
  const [selectedTraits, setSelectedTraits] = useState<string[]>([]);
  
  const [formData, setFormData] = useState({
    userType: '',
    firstName: '',
    lastName: '',
    age: '',
    gender: '',
    city: '',
    country: '',
    industry: '',
    domain: '', // This will store the domain key for the dropdown
    degreeType: '',
    fieldOfStudy: '',
    institution: '',
    graduationYear: '',
    workPreference: '',
    careerAspirations: '',
    hardSkills: [] as string[],
    softSkills: [] as string[],
    experiences: [] as Experience[],
    personalityTraits: selectedTraits,
  });

  // Helper function to parse domain data
  const parseDomainData = (domainValue: any): { name: string; key: string; industry: string } | null => {
    if (!domainValue) {
      console.log('🚫 No domain value provided');
      return null;
    }

    try {
      // If it's already an object
      if (typeof domainValue === 'object' && domainValue.name && domainValue.key) {
        console.log('✅ Domain is already an object:', domainValue);
        return domainValue;
      }

      // If it's a JSON string
      if (typeof domainValue === 'string') {
        try {
          const parsed = JSON.parse(domainValue);
          if (parsed.name && parsed.key) {
            console.log('✅ Parsed domain from JSON string:', parsed);
            return parsed;
          }
        } catch (e) {
          // Not JSON, treat as plain string
          console.log('📝 Domain is plain string, will try to match:', domainValue);
          return null;
        }
      }

      console.log('❌ Invalid domain data:', domainValue);
      return null;
    } catch (error) {
      console.error('❌ Error parsing domain data:', error);
      return null;
    }
  };

  // Helper function to find domain by key in available options
  const findDomainByKey = (domainKey: string, industry: string): DomainData | null => {
    if (!domainKey || !industry) return null;
    
    const domains = getIndustryDomains(industry);
    const found = domains.find(d => 
      d.key.toLowerCase() === domainKey.toLowerCase() || 
      d.name.toLowerCase() === domainKey.toLowerCase()
    );
    
    console.log(`🔍 Looking for domain key "${domainKey}" in industry "${industry}":`, found);
    return found || null;
  };

  useEffect(() => {
    if (profile) {
      console.log('👤 Profile industry:', profile.industry);
      console.log('👤 Profile domain:', profile.domain);
      
      // Parse the domain data
      const parsedDomain = parseDomainData(profile.domain);
      let domainKey = '';
      
      if (parsedDomain) {
        // Use the key from parsed domain
        domainKey = parsedDomain.key;
        console.log('🎯 Using domain key from parsed data:', domainKey);
      } else if (typeof profile.domain === 'string') {
        // Try to find domain by name if it's a plain string
        const foundDomain = findDomainByKey(profile.domain, profile.industry);
        if (foundDomain) {
          domainKey = foundDomain.key;
          console.log('🎯 Found domain key by name lookup:', domainKey);
        }
      }

      setFormData({
        userType: profile.userType || '',
        firstName: profile.firstName || '',
        lastName: profile.lastName || '',
        age: profile.age || '',
        gender: profile.gender || '',
        city: profile.city || '',
        country: profile.country || '',
        industry: profile.industry || '',
        domain: domainKey, // Set the domain key for dropdown
        degreeType: profile.degreeType || '',
        fieldOfStudy: profile.fieldOfStudy || '',
        institution: profile.institution || '',
        graduationYear: profile.graduationYear ? String(profile.graduationYear) : '',
        workPreference: profile.workPreference || '',
        careerAspirations: profile.careerAspirations || '',
        hardSkills: profile.skills.filter(s => s.type === 'hard').map(s => s.skill),
        softSkills: profile.skills.filter(s => s.type === 'soft').map(s => s.skill),
        experiences: profile.experiences || [],
        personalityTraits: selectedTraits,
      });

      if (profile.personalityTraits) {
        setSelectedTraits(Object.values(profile.personalityTraits));
      }

      if (profile.country) {
        const countryCode = countryOptions.find(c => c.label === profile.country)?.value;
        if (countryCode) {
          loadCities(countryCode);
        }
      }
    }
  }, [profile, countryOptions]);

  useEffect(() => {
    loadProfile();
    loadInitialCountries();
  }, []);

  const loadProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.id) {
        await getProfile(user.id);
      }
    } catch (error) {
      toast.showToast('Failed to load profile', 'error');
    }
  };

  const loadInitialCountries = async () => {
    const countries = await fetchInitialCountries();
    setCountryOptions(countries);
  };

  const loadCities = async (countryCode: string) => {
    try {
      const cities = await fetchCities(countryCode);
      setCityOptions(cities);
    } catch (error) {
      console.error('Error loading cities:', error);
      toast.showToast('Failed to load cities', 'error');
    }
  };

  const handleCountrySearch = async (query: string) => {
    const results = await searchCountries(query);
    setCountryOptions(results);
  };

  const handleCitySearch = async (query: string) => {
    const countryCode = countryOptions.find(c => c.label === formData.country)?.value;
    if (countryCode) {
      const cities = await searchCities(countryCode, query);
      setCityOptions(cities);
    }
  };

  const handleBack = () => {
    if (loading || refreshing) return;
  };

 const getDomainOptions = () => {
  if (!formData.industry) return [];
  const domains = getIndustryDomains(formData.industry);
  return domains.map((domain) => ({
    label: domain.name,
    value: domain.key.toLowerCase(), // 🔥 fix here
  }));
};
  
  const handleAddExperience = () => {
    if (formData.experiences.length >= 5) return;
    setFormData(prev => ({
      ...prev,
      experiences: [
        ...prev.experiences,
        { title: '', company: '', startYear: undefined, endYear: undefined, description: '' }
      ]
    }));
  };

  const handleRemoveExperience = (index: number) => {
    setFormData(prev => ({
      ...prev,
      experiences: prev.experiences.filter((_, i) => i !== index)
    }));
  };

  const handleUpdateExperience = (index: number, field: keyof Experience, value: string | number | undefined) => {
    const updatedExperiences = [...formData.experiences];
    updatedExperiences[index] = { ...updatedExperiences[index], [field]: value };
    setFormData(prev => ({
      ...prev,
      experiences: updatedExperiences
    }));
  };

  const validateYears = (exp: Experience): boolean => {
    if (!exp.startYear && !exp.endYear) return true;
    if (exp.startYear && !exp.endYear) return true;
    if (!exp.startYear && exp.endYear) {
      toast.showToast('End year cannot be set without a start year', 'error');
      return false;
    }
    if (exp.startYear && exp.endYear && exp.startYear > exp.endYear) {
      toast.showToast('Start year must be before or equal to end year', 'error');
      return false;
    }
    return true;
  };

  const handleTraitToggle = (trait: string) => {
    setSelectedTraits(prev => 
      prev.includes(trait)
        ? prev.filter(t => t !== trait)
        : [...prev, trait]
    );
  };

  const validateProfileData = () => {
    const errors: string[] = [];

    const isEmpty = (val?: string | number) =>
      !val || (typeof val === 'string' && val.trim() === '');

    // Basic Fields
    if (isEmpty(formData.firstName)) errors.push('First name is required.');
    if (isEmpty(formData.lastName)) errors.push('Last name is required.');
    if (isEmpty(formData.age) || isNaN(Number(formData.age))) errors.push('Valid age is required.');
    if (isEmpty(formData.city)) errors.push('City is required.');
    if (isEmpty(formData.country)) errors.push('Country is required.');
    if (isEmpty(formData.degreeType)) errors.push('Degree type is required.');
    if (isEmpty(formData.fieldOfStudy)) errors.push('Field of study is required.');
    if (isEmpty(formData.institution)) errors.push('Institution is required.');
    if (isEmpty(formData.graduationYear)) errors.push('Graduation year is required.');
    if (isEmpty(formData.workPreference)) errors.push('Work preference is required.');
    if (isEmpty(formData.careerAspirations)) errors.push('Career aspirations are required.');

    // Skills
    const hardSkills = formData.hardSkills || [];
    const softSkills = formData.softSkills || [];
    if (hardSkills.length < 3) errors.push('At least 3 hard skills are required.');
    if (softSkills.length < 3) errors.push('At least 3 soft skills are required.');

    // Experience
    const experiences = formData.experiences || [];
    if (experiences.length === 0) {
      errors.push('At least one work experience entry is required.');
    } else {
      experiences.forEach((exp, idx) => {
        if (isEmpty(exp.title)) errors.push(`Job title is missing for experience ${idx + 1}.`);
        if (isEmpty(exp.company)) errors.push(`Company is missing for experience ${idx + 1}.`);
        if (isEmpty(exp.startYear)) errors.push(`Start year is missing for experience ${idx + 1}.`);
        if (isEmpty(exp.description)) errors.push(`Description is missing for experience ${idx + 1}.`);
      });
    }

    // Traits
    if ((formData.personalityTraits || []).length < 3)
      errors.push('At least 3 personality traits are required.');

    return errors;
  };

  const handleSave = async () => {
    const validationErrors = validateProfileData();
    if (validationErrors.length > 0) {
      toast.showToast(validationErrors[0], 'warning');
      return;
    }

    if (!profile) {
      toast.showToast('Profile not loaded', 'error');
      return;
    }

    // Validate domain
    if (!formData.domain) {
      toast.showToast('Please select a domain before saving.', 'warning');
      return;
    }

    // Validate skills requirements
    if (formData.hardSkills.length < 3 || formData.softSkills.length < 3) {
      toast.showToast('Please select at least 3 hard skills and 3 soft skills', 'warning');
      return;
    }

    // Validate experience
    const hasValidExperience = formData.experiences.some(exp => 
      exp.title?.trim() && 
      exp.company?.trim() && 
      exp.startYear
    );
    
    if (!hasValidExperience) {
      toast.showToast('Please add at least one complete work experience', 'warning');
      return;
    }

    // Validate education
    if (!formData.degreeType || !formData.fieldOfStudy?.trim() || !formData.institution?.trim()) {
      toast.showToast('Please complete your education information', 'warning');
      return;
    }

    // Validate personality traits
    if (!Array.isArray(selectedTraits) || selectedTraits.length < 3) {
      toast.showToast('Please select at least 3 personality traits', 'warning');
      return;
    }

    // Validate years in experiences
    const allExperiencesValid = formData.experiences.every(validateYears);
    if (!allExperiencesValid) return;

    setLoading(true);
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!user) throw new Error('No authenticated user');

      // Convert domain key back to domain object for saving
      const selectedDomain = findDomainByKey(formData.domain, formData.industry);
      const domainToSave = selectedDomain ? JSON.stringify(selectedDomain) : formData.domain;

      console.log('💾 Saving domain:', domainToSave);

      const updatedSkills = [
        ...formData.hardSkills.map(skill => ({ skill, type: 'hard' as const })),
        ...formData.softSkills.map(skill => ({ skill, type: 'soft' as const })),
      ];

      const updatedProfile = {
        ...profile,
        userType: formData.userType,
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        age: formData.age,
        gender: formData.gender,
        city: formData.city.trim(),
        country: formData.country,
        industry: formData.industry,
        domain: domainToSave,
        degreeType: formData.degreeType,
        fieldOfStudy: formData.fieldOfStudy.trim(),
        institution: formData.institution.trim(),
        graduationYear: formData.graduationYear,
        workPreference: formData.workPreference,
        careerAspirations: formData.careerAspirations,
        skills: updatedSkills,
        experiences: formData.experiences,
        personalityTraits: selectedTraits      
      };

      const profileId = await saveProfile(updatedProfile);
      if (!profileId) throw new Error('Failed to update profile');

      await getProfile(profileId, true);
      toast.showToast('Profile updated successfully!', 'success');
    } catch (error) {
      toast.showToast(
        error instanceof Error ? error.message : 'Failed to update profile',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  if (profileLoading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color={theme.colors.gradientEnd} />
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.container, { backgroundColor: theme.colors.background }]}
      >
        <LinearGradient
          colors={[theme.colors.gradientStart, 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 0.6 }}
          style={styles.headerGradient}
        />

        <Animated.View 
          entering={FadeInDown.delay(100).duration(600)}
          style={styles.header}
        >
          <BackButton />
<Text style={[styles.headerTitle, { color: theme.colors.textPrimary }]}>Edit Profile</Text>
<View style={{ width: 24 }} />
        </Animated.View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <GlassCard style={styles.formSection}>
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <User color={theme.colors.gradientEnd} size={24} />
                <Text style={styles.sectionTitle}>Personal Information</Text>
                <Tooltip
                  content="Your personal information helps us personalize your experience and provide more accurate recommendations."
                  position="right"
                  style={{ marginLeft: 8 }}
                />
              </View>

              <View style={styles.emailContainer}>
                <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Email</Text>
                <View style={[styles.emailField, { backgroundColor: 'rgba(255, 255, 255, 0.05)' }]}>
                  <Mail size={16} color={theme.colors.textSecondary} />
                  <Text style={[styles.emailText, { color: theme.colors.textSecondary }]}>
                    {profile?.email || 'Email not available'}
                  </Text>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Dropdown
                  label="User Type *"
                  value={formData.userType}
                  options={USER_TYPES}
                  onChange={(value) => setFormData(prev => ({ ...prev, userType: value }))}
                  placeholder="Select your user type"
                  required
                  searchable={true}
                />
                <Tooltip
                  content="Your user type helps us tailor our recommendations to your career stage."
                  position="right"
                  style={{ position: 'absolute', right: -30, top: 10 }}
                />
              </View>

              <View style={styles.nameContainer}>
                <View style={[styles.inputGroup, styles.nameInput]}>
                  <Text style={[styles.label, { color: theme.colors.textSecondary }]}>First Name *</Text>
                  <TextInput
                    style={[styles.input, { color: theme.colors.textPrimary }]}
                    value={formData.firstName}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, firstName: text }))}
                    placeholder="Enter first name"
                    placeholderTextColor="#666"
                    editable={!loading && !refreshing}
                  />
                </View>

                <View style={[styles.inputGroup, styles.nameInput]}>
                  <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Last Name</Text>
                  <TextInput
                    style={[styles.input, { color: theme.colors.textPrimary }]}
                    value={formData.lastName}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, lastName: text }))}
                    placeholder="Enter last name"
                    placeholderTextColor="#666"
                    editable={!loading && !refreshing}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Age</Text>
                <TextInput
                  style={[styles.input, { color: theme.colors.textPrimary }]}
                  value={formData.age}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, age: text }))}
                  placeholder="Enter your age"
                  placeholderTextColor="#666"
                  keyboardType="numeric"
                  editable={!loading && !refreshing}
                />
                <Tooltip
                  content="Your age helps us provide more relevant career recommendations."
                  position="right"
                  style={{ position: 'absolute', right: -30, top: 10 }}
                />
              </View>

              <View style={styles.inputGroup}>
                <Dropdown
                  label="Gender"
                  value={formData.gender}
                  options={GENDER_OPTIONS}
                  onChange={(value) => setFormData(prev => ({ ...prev, gender: value }))}
                  placeholder="Select your gender"
                  searchable={true}
                />
              </View>

              <View style={styles.inputGroup}>
                <Dropdown
                  label="Country *"
                  value={countryOptions.find(c => c.label === formData.country)?.value || ''}
                  options={countryOptions}
                  onChange={(selectedCountryValue) => {
                    const selectedCountry = countryOptions.find(c => c.value === selectedCountryValue);
                    if (selectedCountry) {
                      setFormData(prev => ({
                        ...prev,
                        country: selectedCountry.label,
                        city: '',
                      }));
                      loadCities(selectedCountry.value);
                    }
                  }}
                  onSearch={handleCountrySearch}
                  placeholder="Select your country"
                  disabled={loading || refreshing}
                  required
                  searchable
                  loading={isLoadingCountries}
                />
                <Tooltip
                  content="Your location helps us provide accurate salary estimates and job recommendations."
                  position="right"
                  style={{ position: 'absolute', right: -30, top: 10 }}
                />
              </View>

              <View style={styles.inputGroup}>
                <Dropdown
                  label="City *"
                  value={formData.city}
                  options={cityOptions}
                  onChange={(cityName) => setFormData(prev => ({ ...prev, city: cityName }))}
                  onSearch={handleCitySearch}
                  placeholder={formData.country ? "Select your city" : "Select a country first"}
                  disabled={!formData.country || loading || refreshing}
                  required
                  searchable={true}
                  loading={isLoadingCities}
                />
              </View>
            </View>

            <View style={styles.sectionDivider} />

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <GraduationCap color={theme.colors.gradientEnd} size={24} />
                <Text style={styles.sectionTitle}>Education</Text>
                <Tooltip
                  content="Your education details help us match you with relevant career opportunities."
                  position="right"
                  style={{ marginLeft: 8 }}
                />
              </View>

              <View style={styles.inputGroup}>
                <Dropdown
                  label="Degree Type"
                  value={formData.degreeType}
                  options={degreeTypes.types}
                  onChange={(value) => setFormData(prev => ({ ...prev, degreeType: value }))}
                  placeholder="Select your qualification"
                  searchable={true}
                />
                <Tooltip
                  content="Your highest level of education completed."
                  position="right"
                  style={{ position: 'absolute', right: -30, top: 10 }}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Field of Study</Text>
                <TextInput
                  style={[styles.input, { color: theme.colors.textPrimary }]}
                  value={formData.fieldOfStudy}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, fieldOfStudy: text }))}
                  placeholder="e.g. Computer Science"
                  placeholderTextColor="#666"
                  editable={!loading && !refreshing}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Institution</Text>
                <TextInput
                  style={[styles.input, { color: theme.colors.textPrimary }]}
                  value={formData.institution}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, institution: text }))}
                  placeholder="e.g. Stanford University"
                  placeholderTextColor="#666"
                  editable={!loading && !refreshing}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Graduation Year</Text>
                <TextInput
                  style={[styles.input, { color: theme.colors.textPrimary }]}
                  value={formData.graduationYear}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, graduationYear: text }))}
                  placeholder="e.g. 2023"
                  placeholderTextColor="#666"
                  keyboardType="numeric"
                  editable={!loading && !refreshing}
                />
              </View>
            </View>

            <View style={styles.sectionDivider} />

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Briefcase color={theme.colors.gradientEnd} size={24} />
                <Text style={styles.sectionTitle}>Career</Text>
                <Tooltip
                  content="Your industry and domain help us provide targeted career advice."
                  position="right"
                  style={{ marginLeft: 8 }}
                />
              </View>

              <View style={styles.inputGroup}>
                <Dropdown
                  label="Industry"
                  value={formData.industry}
                  options={INDUSTRIES}
                  onChange={(value) => {
                    console.log('🏭 Industry changed to:', value);
                    setFormData(prev => ({ 
                      ...prev, 
                      industry: value,
                      domain: '', // Reset domain when industry changes
                      hardSkills: [],
                    }));
                  }}
                  placeholder="Select your industry"
                  searchable={true}
                />
                <Tooltip
                  content="The broad sector you work in (e.g., Technology, Healthcare)."
                  position="right"
                  style={{ position: 'absolute', right: -30, top: 10 }}
                />
              </View>

              <View style={styles.inputGroup}>
  <Dropdown
    label="Domain"
    value={formData.domain?.toLowerCase() || ''}
    options={getDomainOptions()}
    onChange={(value) => {
      const matched = getIndustryDomains(formData.industry).find(
        (d) => d.key.toLowerCase() === value.toLowerCase()
      );
      setFormData((prev) => ({
        ...prev,
        domain: matched?.key || '',
        hardSkills: [],
      }));
    }}
    placeholder="Select your domain"
    disabled={!formData.industry}
    searchable
  />
  <Tooltip
    content="Your specific area of expertise within your industry."
    position="right"
    style={{ position: 'absolute', right: -30, top: 10 }}
  />
</View>
            </View>

            <View style={styles.sectionDivider} />

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Code color={theme.colors.gradientEnd} size={24} />
                <Text style={styles.sectionTitle}>Skills</Text>
                <Tooltip
                  content="Select at least 3 hard skills and 3 soft skills that best represent your abilities."
                  position="right"
                  style={{ marginLeft: 8 }}
                />
              </View>

              <SkillsSelector
                domain={formData.domain ? findDomainByKey(formData.domain, formData.industry) : null}      
                selectedHardSkills={formData.hardSkills}
                selectedSoftSkills={formData.softSkills}
                onHardSkillsChange={(skills) => setFormData(prev => ({ ...prev, hardSkills: skills }))}
                onSoftSkillsChange={(skills) => setFormData(prev => ({ ...prev, softSkills: skills }))}
              />
            </View>

            <View style={styles.sectionDivider} />

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Building2 color={theme.colors.gradientEnd} size={24} />
                <Text style={styles.sectionTitle}>Work Experience</Text>
                <Tooltip
                  content="Add your work history to help us understand your career trajectory."
                  position="right"
                  style={{ marginLeft: 8 }}
                />
              </View>

              {formData.experiences.map((experience, index) => (
                <GlassCard key={index} style={styles.experienceCard}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>Experience {index + 1}</Text>
                    {index > 0 && (
                      <TouchableOpacity
                        onPress={() => handleRemoveExperience(index)}
                        style={styles.removeButton}
                      >
                        <X color={theme.colors.error} size={20} />
                      </TouchableOpacity>
                    )}
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Job Title *</Text>
                    <TextInput
                      style={[styles.input, { color: theme.colors.textPrimary }]}
                      value={experience.title}
                      onChangeText={(text) => handleUpdateExperience(index, 'title', text)}
                      placeholder="e.g. Senior Software Engineer"
                      placeholderTextColor="#666"
                    />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Company *</Text>
                    <TextInput
                      style={[styles.input, { color: theme.colors.textPrimary }]}
                      value={experience.company}
                      onChangeText={(text) => handleUpdateExperience(index, 'company', text)}
                      placeholder="e.g. Google"
                      placeholderTextColor="#666"
                    />
                  </View>

                  <View style={styles.yearContainer}>
                    <View style={[styles.inputGroup, styles.yearInput]}>
                      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Start Year</Text>
                      <TextInput
                        style={[styles.input, { color: theme.colors.textPrimary }]}
                        value={experience.startYear?.toString() || ''}
                        onChangeText={(text) => {
                          const year = text ? parseInt(text, 10) : undefined;
                          handleUpdateExperience(index, 'startYear', year);
                        }}
                        placeholder="YYYY"
                        placeholderTextColor="#666"
                        keyboardType="numeric"
                        maxLength={4}
                      />
                    </View>

                    <View style={[styles.inputGroup, styles.yearInput]}>
                      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>End Year</Text>
                      <TextInput
                        style={[styles.input, { color: theme.colors.textPrimary }]}
                        value={experience.endYear?.toString() || ''}
                        onChangeText={(text) => {
                          const year = text ? parseInt(text, 10) : undefined;
                          handleUpdateExperience(index, 'endYear', year);
                        }}
                        placeholder="YYYY"
                        placeholderTextColor="#666"
                        keyboardType="numeric"
                        maxLength={4}
                      />
                      <Tooltip
                        content="Leave blank for current positions."
                        position="right"
                        style={{ position: 'absolute', right: -30, top: 10 }}
                      />
                    </View>
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Description</Text>
                    <TextInput
                      style={[styles.input, styles.textArea, { color: theme.colors.textPrimary }]}
                      value={experience.description}
                      onChangeText={(text) => handleUpdateExperience(index, 'description', text)}
                      placeholder="Describe your key responsibilities and achievements"
                      placeholderTextColor="#666"
                      multiline
                      numberOfLines={4}
                      textAlignVertical="top"
                    />
                  </View>
                </GlassCard>
              ))}

              {formData.experiences.length < 5 && (
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={handleAddExperience}
                >
                  <Plus color={theme.colors.gradientEnd} size={20} />
                  <Text style={styles.addButtonText}>Add Another Role</Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.sectionDivider} />

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Building2 color={theme.colors.gradientEnd} size={24} />
                <Text style={styles.sectionTitle}>Work Preferences</Text>
                <Tooltip
                  content="Your preferred work arrangement affects our job recommendations."
                  position="right"
                  style={{ marginLeft: 8 }}
                />
              </View>

              <View style={styles.inputGroup}>
                <Dropdown
                  label="Work Preference"
                  value={formData.workPreference}
                  options={WORK_PREFERENCES}
                  onChange={(value) => setFormData(prev => ({ ...prev, workPreference: value }))}
                  placeholder="Select your preferred work style"
                  searchable={true}
                />
                <Tooltip
                  content="Remote: Work from anywhere. Hybrid: Mix of remote and office. On-site: Full-time office presence."
                  position="right"
                  style={{ position: 'absolute', right: -30, top: 10 }}
                />
              </View>
            </View>

            <View style={styles.sectionDivider} />

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Target color={theme.colors.gradientEnd} size={24} />
                <Text style={styles.sectionTitle}>Career Aspirations</Text>
                <Tooltip
                  content="Describe your career goals to help us provide relevant guidance."
                  position="right"
                  style={{ marginLeft: 8 }}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Career Aspirations</Text>
                <TextInput
                  style={[styles.input, styles.textArea, { color: theme.colors.textPrimary }]}
                  value={formData.careerAspirations}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, careerAspirations: text }))}
                  placeholder="What are your career goals?"
                  placeholderTextColor="#666"
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  editable={!loading && !refreshing}
                />
              </View>
            </View>

            <View style={styles.sectionDivider} />

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Brain color={theme.colors.gradientEnd} size={24} />
                <Text style={styles.sectionTitle}>Personality Traits</Text>
                <Tooltip
                  content="Select traits that describe your work style to help match you with suitable roles."
                  position="right"
                  style={{ marginLeft: 8 }}
                />
              </View>
              <View style={styles.traitsContainer}>
                {profile?.personalityTraits && Object.entries(profile.personalityTraits).map(([key, value], index) => (
                  <TouchableOpacity
                    key={`${key}-${index}`}
                    style={[
                      styles.traitChip,
                      selectedTraits.includes(value) && styles.selectedTrait
                    ]}
                    onPress={() => handleTraitToggle(value)}
                  >
                    <Text style={[
                      styles.traitText,
                      selectedTraits.includes(value) && styles.selectedTraitText
                    ]}>
                      {value}
                    </Text>
                    {selectedTraits.includes(value) && (
                      <X color={theme.colors.error} size={16} style={styles.removeIcon} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </GlassCard>

          <Animated.View 
            entering={FadeInUp.delay(300).duration(600)}
            style={styles.footer}
          >
            <GradientButton
              title={loading ? "Saving..." : refreshing ? "Refreshing..." : "Save Changes"}
              onPress={handleSave}
              loading={loading || refreshing}
              style={styles.button}
              disabled={loading || refreshing}
            />
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 180,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    fontFamily: Platform.select({
      ios: 'Inter-Bold',
      android: 'Inter-Bold',
      default: 'Inter-Bold, sans-serif'
    }),
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  formSection: {
    marginBottom: 20,
  },
  nameContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 20,
  },
  nameInput: {
    flex: 1,
    marginBottom: 0,
  },
  inputGroup: {
    marginBottom: 20,
    position: 'relative',
  },
  label: {
    fontSize: 14,
    marginBottom: 8,
  },
  input: {
    height: 48,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  textArea: {
    height: 120,
    paddingTop: 12,
    paddingBottom: 12,
    textAlignVertical: 'top',
  },
  footer: {
    marginTop: 32,
    marginBottom: 100,
  },
  button: {
    width: '100%',
  },
  sectionDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginVertical: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  emailContainer: {
    marginBottom: 24,
  },
  emailField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
  },
  emailText: {
    fontSize: 16,
  },
  experienceCard: {
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  removeButton: {
    padding: 4,
  },
  yearContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  yearInput: {
    flex: 1,
    marginBottom: 0,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  addButtonText: {
    color: '#22D3EE',
    fontSize: 16,
    fontWeight: '600',
  },
  traitsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  traitChip: {
    backgroundColor: 'rgba(124, 58, 237, 0.1)',
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'rgba(124, 58, 237, 0.2)',
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectedTrait: {
    backgroundColor: 'rgba(34, 211, 238, 0.1)',
    borderColor: '#22D3EE',
  },
  traitText: {
    fontSize: 14,
    color: '#D1D5DB',
    marginRight: 4,
  },
  selectedTraitText: {
    color: '#22D3EE',
    fontWeight: '600',
  },
  removeIcon: {
    marginLeft: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
});