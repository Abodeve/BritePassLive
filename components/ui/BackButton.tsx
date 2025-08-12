import React from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  Platform,
  View,
} from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { router } from 'expo-router';
import { BlurView } from 'expo-blur';
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useThemeContext } from '../../context/ThemeContext';

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);

type BackButtonProps = {
  to?: string;
  onPress?: () => void;
};

export default function BackButton({ to, onPress }: BackButtonProps) {
  const { theme } = useThemeContext();
  const insets = useSafeAreaInsets();
  const scale = useSharedValue(1);

  const handlePress = () => {
    scale.value = withSpring(0.95, {}, () => {
      scale.value = withSpring(1);
    });

    if (onPress) {
      onPress();
    } else if (to) {
      router.replace(to);
    } else {
      router.back();
    }
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const ButtonWrapper = Platform.OS === 'web' ? View : BlurView;
  const buttonWrapperProps = Platform.OS === 'web'
    ? { style: [styles.button, { backgroundColor: `${theme.colors.cardPrimary}88` }] }
    : { intensity: 30, tint: theme.isDark ? "dark" : "light", style: styles.button };

  return (
    <Animated.View
      entering={FadeIn.duration(600)}
      style={[styles.container, { marginTop: insets.top + 8 }]}
    >
      <ButtonWrapper {...buttonWrapperProps}>
        <LinearGradient
          colors={[`${theme.colors.gradientStart}33`, `${theme.colors.gradientEnd}33`]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        >
          <AnimatedTouchableOpacity
            onPress={handlePress}
            style={[styles.touchable, animatedStyle]}
            activeOpacity={0.7}
          >
            <ChevronLeft color={theme.colors.textPrimary} size={24} />
          </AnimatedTouchableOpacity>
        </LinearGradient>
      </ButtonWrapper>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingLeft: 12,
    marginBottom: 20,
    alignSelf: 'flex-start',
  },
  button: {
    width: 48,
    height: 48,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 24,
  },
  touchable: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
});