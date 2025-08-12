import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { 
  useAnimatedStyle, 
  withSpring,
  FadeIn 
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useThemeContext } from '../../context/ThemeContext';

interface Section {
  name: string;
  progress: number;
}

interface SectionCompletionBarsProps {
  sections: Section[];
}

export default function SectionCompletionBars({ sections }: SectionCompletionBarsProps) {
  const { theme } = useThemeContext();

  return (
    <View style={styles.container}>
      {sections.map((section, index) => (
        <Animated.View 
          key={section.name}
          entering={FadeIn.delay(index * 100)}
          style={styles.sectionContainer}
        >
          <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>
            {section.name}
          </Text>
          <View style={[styles.barContainer, { backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)' }]}>
            <LinearGradient
              colors={[theme.colors.gradientStart, theme.colors.gradientEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[
                styles.progressBar,
                { width: `${section.progress}%` }
              ]}
            />
          </View>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 12,
  },
  sectionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sectionLabel: {
    width: 80,
    fontSize: 14,
  },
  barContainer: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
});