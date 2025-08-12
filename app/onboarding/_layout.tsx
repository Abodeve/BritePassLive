import { Stack } from 'expo-router';
import { OnboardingProvider } from '../../context/OnboardingContext';

export default function OnboardingLayout() {
  return (
    <OnboardingProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#121212' },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="personal-info" />
        <Stack.Screen name="education" />
        <Stack.Screen name="work-experience" />
        <Stack.Screen name="industry" />
        <Stack.Screen name="domain" />
        <Stack.Screen name="skills" />
        <Stack.Screen name="work-preferences" />
        <Stack.Screen name="career-aspirations" />
        <Stack.Screen name="personality" />
        <Stack.Screen name="summary" />
        <Stack.Screen name="completion" />
      </Stack>
    </OnboardingProvider>
  );
}