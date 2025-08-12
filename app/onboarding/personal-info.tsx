import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';
import { supabase } from '../../lib/supabase';

import { useThemeContext } from '../../context/ThemeContext';
import { useOnboarding } from '../../context/OnboardingContext';
import { useToast } from '../../context/ToastContext';
import GlassCard from '../../components/ui/GlassCard';
import GradientButton from '../../components/ui/GradientButton';
import ProgressBar from '../../components/ui/ProgressBar';
import BackButton from '../../components/ui/BackButton';
import Dropdown from '../../components/ui/Dropdown';

const GENDER_OPTIONS = [
  { label: 'Male', value: 'male' },
  { label: 'Female', value: 'female' },
  { label: 'Non-binary', value: 'non-binary' },
  { label: 'Other', value: 'other' },
  { label: 'Prefer not to say', value: 'prefer-not' },
];

export default function PersonalInfoScreen() {
  const { theme } = useThemeContext();
  const toast = useToast();
  const { state, setPersonalInfo } = useOnboarding();
  const [firstName, setFirstName] = useState(state?.firstName || '');
  const [lastName, setLastName] = useState(state?.lastName || '');
  const [age, setAge] = useState(state?.age || '');
  const [selectedGender, setSelectedGender] = useState(state?.gender || '');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [countryOptions, setCountryOptions] = useState<Array<{label: string, value: string}>>([]);
  const [cityOptions, setCityOptions] = useState<{ label: string, value: string }[]>([]);
  const [isLoadingCities, setIsLoadingCities] = useState(false);

  // Load countries from Supabase
  const loadCountries = async (searchQuery = '') => {
    try {
      let query = supabase
        .from('countries')
        .select('code, name')
        .order('name', { ascending: true });

      if (searchQuery) {
        query = query.ilike('name', `%${searchQuery}%`);
      }

      const { data, error } = await query;
      if (error) throw error;

      setCountryOptions(data?.map(c => ({
        label: c.name,
        value: c.code,
      })) || []);

      // Restore previous country selection if exists
      if (!searchQuery && state?.location?.country) {
        const country = data?.find(c => c.name === state.location.country);
        if (country) {
          setSelectedCountry(country.code);
          await loadCities(country.code);
        }
      }
    } catch (error) {
      toast.showToast('Failed to load countries', 'error');
      console.error('Error loading countries:', error);
    }
  };

  // Load cities from Supabase when country is selected
  const loadCities = async (countryCode: string, searchQuery = '') => {
    if (!countryCode) return;

    try {
      setIsLoadingCities(true);
      let query = supabase
        .from('cities')
        .select('name')
        .eq('country_code', countryCode)
        .order('name', { ascending: true });

      if (searchQuery) {
        query = query.ilike('name', `%${searchQuery}%`);
      }

      const { data, error } = await query;

      if (error) throw error;

      const cityOptions = data?.map(city => ({
        label: city.name,
        value: city.name,
      })) || [];

      setCityOptions(cityOptions);

      // Restore previous city selection if exists
      if (state?.location?.city && cityOptions.some(c => c.value === state.location.city)) {
        setSelectedCity(state.location.city);
      }
    } catch (error) {
      toast.showToast('Failed to load cities', 'error');
      console.error('Error loading cities:', error);
    } finally {
      setIsLoadingCities(false);
    }
  };

  // Initial load
  useEffect(() => {
    loadCountries();
  }, []);

  const handleCountrySearch = async (query: string) => {
    await loadCountries(query);
  };

  const handleCountrySelect = async (countryCode: string) => {
    const selectedCountryOption = countryOptions.find(c => c.value === countryCode);
    if (selectedCountryOption) {
      setSelectedCountry(countryCode);
      setSelectedCity(null); // Reset city when country changes
      await loadCities(countryCode);
    }
  };

  const handleCitySearch = async (query: string) => {
    if (selectedCountry) {
      await loadCities(selectedCountry, query);
    }
  };

  const handleCityDropdownOpen = async () => {
    if (selectedCountry) {
      await loadCities(selectedCountry);
    }
  };

  const validateAge = (value: string) => {
    const numAge = parseInt(value, 10);
    if (isNaN(numAge)) {
      toast.showToast('Please enter a valid age', 'error');
      return false;
    }
    if (numAge < 16 || numAge > 100) {
      toast.showToast('Age must be between 16 and 100', 'error');
      return false;
    }
    return true;
  };

  const handleContinue = () => {
    if (!firstName || !selectedCountry || !selectedCity) {
      toast.showToast('First name, country, and city are required', 'warning');
      return;
    }

    if (age && !validateAge(age)) {
      return;
    }

    const selectedCountryName = countryOptions.find(c => c.value === selectedCountry)?.label || '';

    setPersonalInfo({
      firstName,
      lastName,
      age,
      gender: selectedGender,
      location: {
        city: selectedCity,
        country: selectedCountryName,
      },
    });
    router.push('/onboarding/education');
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
          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
            Personal Information
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Tell us a bit about yourself
          </Text>
        </Animated.View>

        <ProgressBar currentStep={2} totalSteps={10} />

        <Animated.View 
          entering={FadeInUp.delay(200).duration(600)}
          style={styles.formContainer}
        >
          <GlassCard>
            <View style={styles.nameContainer}>
              <View style={[styles.inputGroup, styles.nameInput]}>
                <Text style={[styles.label, { color: theme.colors.textSecondary }]}>First Name *</Text>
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
                  value={firstName}
                  onChangeText={setFirstName}
                  placeholder="Your first name"
                  placeholderTextColor={theme.colors.placeholder}
                />
              </View>

              <View style={[styles.inputGroup, styles.nameInput]}>
                <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Last Name</Text>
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
                  value={lastName}
                  onChangeText={setLastName}
                  placeholder="Your last name"
                  placeholderTextColor={theme.colors.placeholder}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Age</Text>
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
                value={age}
                onChangeText={(text) => {
                  const numValue = text.replace(/[^0-9]/g, '');
                  setAge(numValue);
                }}
                placeholder="Enter your age (16-100)"
                placeholderTextColor={theme.colors.placeholder}
                keyboardType="numeric"
                maxLength={3}
              />
            </View>

            <View style={styles.inputGroup}>
              <Dropdown
                label="Gender"
                value={selectedGender}
                options={GENDER_OPTIONS}
                onChange={setSelectedGender}
                placeholder="Select your gender"
                placeholderTextColor={theme.colors.placeholder}
                searchable={true}
              />
            </View>

            <View style={styles.inputGroup}>
              <Dropdown
                label="Country"
                value={selectedCountry}
                options={countryOptions}
                onChange={handleCountrySelect}
                onSearch={handleCountrySearch}
                placeholder="Select your country"
                placeholderTextColor={theme.colors.placeholder}
                searchable
                onOpen={loadCountries}
              />
            </View>

            <View style={styles.inputGroup}>
              <Dropdown
                label="City *"
                value={selectedCity || ''}
                options={cityOptions}
                onChange={setSelectedCity}
                onSearch={handleCitySearch}
                placeholder={selectedCountry ? "Select your city" : "Select a country first"}
                placeholderTextColor={theme.colors.placeholder}
                disabled={!selectedCountry || isLoadingCities}
                required
                searchable={true}
                loading={isLoadingCities}
                onOpen={handleCityDropdownOpen}
              />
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
            disabled={!firstName || !selectedCountry || !selectedCity}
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
    paddingHorizontal: 20,
  },
  header: {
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
  footer: {
    paddingHorizontal: 20,
    marginTop: 32,
  },
  button: {
    width: '100%',
  },
});