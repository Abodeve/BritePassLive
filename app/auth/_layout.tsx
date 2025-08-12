import { Stack } from 'expo-router';
import { setupSessionPersistence } from '../../lib/auth/session';
setupSessionPersistence();

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#121212' },
        animation: 'fade',
      }}
    >
      <Stack.Screen name="entry" />
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="sign-up" />
    </Stack>
  );
}