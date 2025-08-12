import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  withSequence,
  withDelay,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

import { useThemeContext } from '../../context/ThemeContext';

const { width } = Dimensions.get('window');
const SEGMENT_GAP = 4;

interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ currentStep, totalSteps }) => {
  const { theme } = useThemeContext();
  const segmentWidth = (width - 40 - (SEGMENT_GAP * (totalSteps - 1))) / totalSteps;

  return (
    <View style={styles.container}>
      {Array.from({ length: totalSteps }).map((_, index) => {
        const isCompleted = index < currentStep;
        const isCurrent = index === currentStep - 1;

        return (
          <Animated.View
            key={index}
            style={[
              styles.segment,
              {
                width: segmentWidth,
                marginRight: index < totalSteps - 1 ? SEGMENT_GAP : 0,
                backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                overflow: 'hidden',
              },
            ]}
          >
            {(isCompleted || isCurrent) && (
              <LinearGradient
                colors={[theme.colors.gradientStart, theme.colors.gradientEnd]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[
                  StyleSheet.absoluteFill,
                  { opacity: isCompleted ? 1 : 0.6 },
                ]}
              />
            )}
          </Animated.View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    height: 4,
    marginBottom: 24,
  },
  segment: {
    height: '100%',
    borderRadius: 2,
  },
});

export default ProgressBar;