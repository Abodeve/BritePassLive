import React, { ReactNode, forwardRef } from 'react';
import {
  View,
  StyleSheet,
  StyleProp,
  ViewStyle,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';

import { useThemeContext } from '../../context/ThemeContext';

interface GlassCardProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
  borderGlow?: boolean;
  backgroundColor?: string;
  onPress?: () => void;
}

const GlassCard = forwardRef<View, GlassCardProps>(
  ({ children, style, intensity = 40, borderGlow = true, backgroundColor, onPress }, ref) => {
    const { theme } = useThemeContext();
    const bgColor = backgroundColor || theme.colors.cardPrimary;
    const CardContainer = onPress ? TouchableOpacity : View;

    const content = (
      <>
        {borderGlow && (
          <LinearGradient
            colors={[theme.colors.gradientStart, theme.colors.gradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              StyleSheet.absoluteFill,
              styles.gradientBorder,
              { borderRadius: theme.borderRadius.lg },
            ]}
          />
        )}
        <View style={styles.content}>{children}</View>
      </>
    );

    // Web fallback (no BlurView)
    if (Platform.OS === 'web') {
      return (
        <CardContainer
          ref={ref}
          style={[
            styles.container,
            {
              backgroundColor: `${bgColor}DD`,
              borderRadius: theme.borderRadius.lg,
              borderColor: theme.colors.cardBorder,
              borderWidth: 1,
              shadowColor: theme.colors.shadow,
            },
            style,
          ]}
          onPress={onPress}
          activeOpacity={0.8}
        >
          {content}
        </CardContainer>
      );
    }

    // Android fallback (no reliable BlurView) with enhanced visibility
    if (Platform.OS === 'android') {
      return (
        <CardContainer
          ref={ref}
          style={[
            styles.container,
            {
              borderRadius: theme.borderRadius.lg,
              backgroundColor: `${bgColor}1A`, // translucent fallback
              borderColor: theme.colors.cardBorder,
              borderWidth: 1,
              shadowColor: theme.colors.shadow,
             elevation: 4, // Increase elevation for better touch detection
            },
            style,
          ]}
          onPress={onPress}
          activeOpacity={0.8}
        >
          {borderGlow && (
            <LinearGradient
              colors={[theme.colors.gradientStart, theme.colors.gradientEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[
                StyleSheet.absoluteFill,
                styles.gradientBorder,
                { borderRadius: theme.borderRadius.lg },
              ]}
            />
          )}
          <LinearGradient
            colors={theme.isDark 
              ? ['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.04)']
              : ['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.8)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              StyleSheet.absoluteFill,
              styles.gradientOverlay,
              { borderRadius: theme.borderRadius.lg },
            ]}
          />
          <View style={styles.content}>{children}</View>
        </CardContainer>
      );
    }

    // iOS default with BlurView
    return (
      <CardContainer
        ref={ref}
        style={[
          styles.container,
          { 
            borderRadius: theme.borderRadius.lg,
            borderColor: theme.colors.cardBorder,
            borderWidth: 1,
            shadowColor: theme.colors.shadow,
          },
          style,
        ]}
        onPress={onPress}
        activeOpacity={0.8}
      >
        {borderGlow && (
          <LinearGradient
            colors={[theme.colors.gradientStart, theme.colors.gradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              StyleSheet.absoluteFill,
              styles.gradientBorder,
              { borderRadius: theme.borderRadius.lg },
            ]}
          />
        )}
        <BlurView
          intensity={intensity}
          tint={theme.isDark ? "dark" : "light"}
          style={[
            styles.blurView,
            {
              backgroundColor: `${bgColor}DD`,
              borderRadius: theme.borderRadius.lg - 1,
            },
          ]}
        >
          <View style={styles.content}>{children}</View>
        </BlurView>
      </CardContainer>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    margin: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  blurView: {
    flex: 1,
    overflow: 'hidden',
  },
  gradientBorder: {
    margin: -1,
    opacity: 0.4,
  },
  gradientOverlay: {
    opacity: 0.8,
  },
  content: {
    padding: 16,
  },
});

export default GlassCard;