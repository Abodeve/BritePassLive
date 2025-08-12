import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';

interface LogoProps {
  size?: number;
  animated?: boolean;
}

const Logo: React.FC<LogoProps> = ({
  size = 128,
  animated = true,
}) => {
  const scale = useSharedValue(0.95);
  const rotation = useSharedValue(0);
  const opacity = useSharedValue(0);

  React.useEffect(() => {
    if (animated) {
      scale.value = withSpring(1, {
        damping: 10,
        stiffness: 100,
      });
      opacity.value = withTiming(1, {
        duration: 500,
        easing: Easing.cubic,
      });

      rotation.value = withRepeat(
        withSequence(
          withTiming(2, { duration: 2000, easing: Easing.sin }),
          withTiming(-2, { duration: 2000, easing: Easing.sin })
        ),
        -1,
        true
      );
    }
  }, [animated]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { rotate: `${rotation.value}deg` },
    ],
    opacity: opacity.value,
  }));

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Animated.View style={[styles.iconWrapper, animatedStyle]}>
        {/* Logo first, centered */}
        <Image
          source={require('../../assets/images/logo.png')}
          style={{ width: size, height: size }}
          resizeMode="contain"
        />

        {/* Glow *inside* wrapper, very faint and behind */}
        <View style={[
          styles.glow,
          {
            width: size * 1.2,
            height: size * 1.2,
            borderRadius: (size * 1.2) / 2,
          }
        ]} />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  glow: {
    position: 'absolute',
    backgroundColor: 'rgba(124, 58, 237, 0.08)', // Much lighter opacity
    zIndex: -1,
  },
});

export default Logo;