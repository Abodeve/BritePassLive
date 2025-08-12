import 'react-native-web';
import React, { useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { View, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { useSharedValue } from 'react-native-reanimated';
import ThemeProvider, { useThemeContext } from '../context/ThemeContext';
import { ToastProvider } from '../context/ToastContext';
import { OnboardingProvider } from '../context/OnboardingContext';
import { LevelProvider } from '../context/LevelContext';
import { PremiumInsightsProvider } from '../context/PremiumInsightsContext';
import { DiscoveryProvider } from '../context/DiscoveryContext';
import DrawerMenu from '../components/ui/DrawerMenu';

import 'react-native-gesture-handler';

function AppContent() {
  useFrameworkReady();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const drawerProgress = useSharedValue(0);
  const { theme } = useThemeContext();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Stack screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
          animation: 'fade',
        }}>
          <Stack.Screen 
            name="(tabs)" 
            options={{ animation: 'fade' }}
            initialParams={{ setIsDrawerOpen }}
          />
          <Stack.Screen name="index" />
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="auth" />
          <Stack.Screen name="discovery" />
          <Stack.Screen name="+not-found" />
        </Stack>
        <StatusBar style={theme.isDark ? "light" : "dark"} />

        <DrawerMenu
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          progress={drawerProgress}
        />
      </View>
    </GestureHandlerRootView>
  );
}

export default function RootLayout() {
  useFrameworkReady();

  return (
    <ThemeProvider>
      <ToastProvider>
        <OnboardingProvider>
          <LevelProvider>
            <PremiumInsightsProvider>
              <DiscoveryProvider>
                <AppContent />
              </DiscoveryProvider>
            </PremiumInsightsProvider>
          </LevelProvider>
        </OnboardingProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});