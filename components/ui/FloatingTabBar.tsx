import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Dimensions,
} from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
  interpolateColor,
  useDerivedValue,
} from 'react-native-reanimated';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Menu, Chrome as Home, Settings } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';

import { useThemeContext } from '../../context/ThemeContext';

const { width } = Dimensions.get('window');

interface AnimatedTabIconProps {
  Icon: any;
  isFocused: boolean;
  gradientColors: string[];
}

const AnimatedTabIcon: React.FC<AnimatedTabIconProps> = ({
  Icon,
  isFocused,
  gradientColors,
}) => {
  const { theme } = useThemeContext();
  const scale = useSharedValue(1);
  const opacity = useSharedValue(isFocused ? 1 : 0.5);
  
  const animatedColor = useDerivedValue(() => {
    return interpolateColor(
      opacity.value,
      [0.5, 1],
      [theme.colors.textSecondary, theme.isDark ? 'white' : theme.colors.textPrimary]
    );
  });

  React.useEffect(() => {
    opacity.value = withSpring(isFocused ? 1 : 0.5);
    scale.value = withSpring(isFocused ? 1.1 : 1);
  }, [isFocused]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
    };
  });

  const colorStyle = useAnimatedStyle(() => {
    return {
      color: animatedColor.value,
    };
  });

  if (isFocused) {
    return (
      <Animated.View style={animatedStyle}>
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.iconBackground}
        >
          <Icon size={24} color="white" strokeWidth={2} />
        </LinearGradient>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[animatedStyle, styles.iconContainer]}>
      <Icon 
        size={24} 
        color={theme.colors.textSecondary} 
        strokeWidth={2} 
      />
    </Animated.View>
  );
};

const FloatingTabBar: React.FC<BottomTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  const { theme } = useThemeContext();

  const handlePress = (action: string, route?: any, isFocused?: boolean) => {
    if (action === 'menu') {
      console.log('📍 Attempting to open drawer');
      if (typeof (global as any).setDrawerOpen === 'function') {
        (global as any).setDrawerOpen(true);
        console.log('📬 Drawer set to: true');
        if (Platform.OS !== 'web') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
      }
      return;
    }
    
    if (action === 'home') {
      const homeRoute = state.routes.find(r => r.name === 'home');
      if (homeRoute) {
        const event = navigation.emit({
          type: 'tabPress',
          target: homeRoute.key,
          canPreventDefault: true,
        });

        if (!isFocused && !event.defaultPrevented) {
          navigation.navigate('home');
          if (Platform.OS !== 'web') {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }
        }
      }
      return;
    }
    
    if (action === 'settings') {
      // Direct navigation to settings/index using router
      router.push('/settings');
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      return;
    }
  };

  const renderTabBarContent = () => (
    <View style={styles.tabsContainer}>
      {/* Menu Button (Left) */}
      <View style={styles.tabSection}>
        <TouchableOpacity
          style={styles.tab}
          onPress={() => handlePress('menu')}
        >
          <AnimatedTabIcon
            Icon={Menu}
            isFocused={false}
            gradientColors={[
              theme.colors.gradientStart,
              theme.colors.gradientEnd,
            ]}
          />
        </TouchableOpacity>
      </View>

      {/* Home Button (Center) */}
      <View style={styles.tabSection}>
        <TouchableOpacity
          style={styles.tab}
          onPress={() => handlePress('home', null, state.routes[state.index].name === 'home')}
        >
          <AnimatedTabIcon
            Icon={Home}
            isFocused={state.routes[state.index].name === 'home'}
            gradientColors={[
              theme.colors.gradientStart,
              theme.colors.gradientEnd,
            ]}
          />
        </TouchableOpacity>
      </View>
      
      {/* Settings Button (Right) */}
      <View style={styles.tabSection}>
        <TouchableOpacity
          style={styles.tab}
          onPress={() => handlePress('settings')}
        >
          <AnimatedTabIcon
            Icon={Settings}
            isFocused={state.routes[state.index].name === 'settings'}
            gradientColors={[
              theme.colors.gradientStart,
              theme.colors.gradientEnd,
            ]}
          />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (Platform.OS === 'web') {
    return (
      <View style={styles.container}>
        <View 
          style={[
            styles.background, 
            { 
              backgroundColor: theme.isDark 
                ? `${theme.colors.cardPrimary}DD` 
                : `${theme.colors.cardPrimary}DD`,
              borderColor: theme.colors.cardBorder,
              borderWidth: 1,
              shadowColor: theme.colors.shadow,
            }
          ]}
        >
          {renderTabBarContent()}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <BlurView
        intensity={80}
        tint={theme.isDark ? "dark" : "light"}
        style={[
          styles.background, 
          { 
            backgroundColor: theme.isDark 
              ? `${theme.colors.cardPrimary}88` 
              : `${theme.colors.cardPrimary}88`,
            borderColor: theme.colors.cardBorder,
            borderWidth: 1,
            shadowColor: theme.colors.shadow,
          }
        ]}
      >
        {renderTabBarContent()}
      </BlurView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 24,
    left: 20,
    right: 20,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  background: {
    borderRadius: 32,
    overflow: 'hidden',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
    width: '100%',
  },
  tabsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  tabSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tab: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBackground: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default FloatingTabBar;