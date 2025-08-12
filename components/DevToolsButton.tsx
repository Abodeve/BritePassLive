import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { supabase } from '../lib/supabase';

export default function DevToolsButton() {
  const handlePress = async () => {
    // 🔐 Log Supabase Access Token
    const { data, error } = await supabase.auth.getSession();
    if (error) {
      console.error('❌ Failed to get session:', error);
    } else {
      const token = data?.session?.access_token;
      if (token) {
        console.log('🔐 Supabase Access Token:', token);
      } else {
        console.warn('⚠️ No access token found. Are you logged in?');
      }
    }

  // 🧪 Log Stripe mode and price ID
//console.log('🧪 Stripe Mode:', STRIPE_MODE);//
//console.log('🧾 Using Price ID:', STRIPE_PRODUCTS.MONTHLY_PREMIUM.priceId);//

    // 🚀 Dev jump logic
    const fakeProfileData = {
      userType: 'professional',
      firstName: 'Test',
      lastName: 'User',
      age: '30',
      gender: 'male',
      city: 'Lisbon',
      country: 'Portugal',
      degreeType: 'bachelor',
      fieldOfStudy: 'Computer Science',
      institution: 'MIT',
      graduationYear: '2015',
      industry: 'Technology',
      domain: JSON.stringify({
        name: 'Software Development',
        key: 'Software',
        industry: 'Technology',
      }),
      workPreference: 'remote',
      careerAspirations: 'CTO of a tech startup',
      experiences: [],
      skills: [],
      personalityTraits: {},
    };

    const encodedProfile = encodeURIComponent(JSON.stringify(fakeProfileData));
    //router.replace(`/onboarding/industry?profileData=${encodedProfile}`);//
    router.replace('/onboarding/industry');
  };

  return (
    <View style={styles.overlay}>
      <TouchableOpacity onPress={handlePress} style={styles.button}>
        <Text style={styles.buttonText}>Dev Jump 🚀</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 9999,
    pointerEvents: 'box-none',
  },
  button: {
    backgroundColor: '#22D3EE',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 24,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  buttonText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 16,
  },
});