import React, { createContext, useContext, ReactNode, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

type ThemeColors = {
  background: string;
  cardPrimary: string;
  cardSecondary: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  gradientStart: string;
  gradientEnd: string;
  success: string;
  warning: string;
  error: string;
  placeholder: string;
  cardBorder: string;
  divider: string;
  shadow: string;
};

type ThemeSpacing = {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  xxl: number;
};

type ThemeFontSizes = {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  xxl: number;
};

type ThemeFontWeights = {
  light: string;
  regular: string;
  medium: string;
  semibold: string;
  bold: string;
};

export type ThemeType = {
  colors: ThemeColors;
  spacing: ThemeSpacing;
  fontSizes: ThemeFontSizes;
  fontWeights: ThemeFontWeights;
  borderRadius: ThemeSpacing;
  isDark: boolean;
};

export type ThemeMode = 'light' | 'dark' | 'system';

const accentColors: Record<string, { 
  dark: { start: string; end: string },
  light: { start: string; end: string }
}> = {
  purple: { 
    dark: { start: '#7C3AED', end: '#22D3EE' },
    light: { start: '#8B5CF6', end: '#0EA5E9' }
  },
  green: { 
    dark: { start: '#14B8A6', end: '#0D9488' },
    light: { start: '#10B981', end: '#059669' }
  },
  blue: { 
    dark: { start: '#3B82F6', end: '#2563EB' },
    light: { start: '#60A5FA', end: '#3B82F6' }
  },
  orange: { 
    dark: { start: '#F97316', end: '#EA580C' },
    light: { start: '#FB923C', end: '#F97316' }
  },
  pink: { 
    dark: { start: '#EC4899', end: '#DB2777' },
    light: { start: '#F472B6', end: '#EC4899' }
  },
};

const defaultAccent = 'purple';

const darkTheme: ThemeType = {
  colors: {
    background: '#121212',
    cardPrimary: '#2E2E3A',
    cardSecondary: '#3F3F4A',
    textPrimary: '#FFFFFF',
    textSecondary: '#D1D5DB',
    textMuted: '#9CA3AF',
    gradientStart: accentColors[defaultAccent].dark.start,
    gradientEnd: accentColors[defaultAccent].dark.end,
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    placeholder: '#AAAAAA',
    cardBorder: 'rgba(255, 255, 255, 0.1)',
    divider: 'rgba(255, 255, 255, 0.1)',
    shadow: 'rgba(0, 0, 0, 0.5)',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  fontSizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 24,
    xxl: 28,
  },
  fontWeights: {
    light: '300',
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  borderRadius: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  },
  isDark: true,
};

const lightTheme: ThemeType = {
  colors: {
    background: '#FFFFFF',
    cardPrimary: '#F5F5F7',
    cardSecondary: '#EAEAEC',
    textPrimary: '#111111',
    textSecondary: '#374151',
    textMuted: '#6B7280',
    gradientStart: accentColors[defaultAccent].light.start,
    gradientEnd: accentColors[defaultAccent].light.end,
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    placeholder: '#9CA3AF',
    cardBorder: 'rgba(0, 0, 0, 0.05)',
    divider: 'rgba(0, 0, 0, 0.05)',
    shadow: 'rgba(0, 0, 0, 0.1)',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  fontSizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 24,
    xxl: 28,
  },
  fontWeights: {
    light: '300',
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  borderRadius: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  },
  isDark: false,
};

interface ThemeContextType {
  theme: ThemeType;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  accentColor: string;
  setAccentColor: (color: string) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context.theme;
};

export const useThemeContext = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeContext must be used within a ThemeProvider');
  }
  return context;
};

const THEME_SETTINGS = {
  mode: 'theme_mode',
  accent: 'theme_accent',
};

type ThemeProviderProps = {
  children: ReactNode;
  initialTheme?: Partial<ThemeType>;
};

const ThemeProvider: React.FC<ThemeProviderProps> = ({ children, initialTheme }) => {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('dark'); // Default to dark mode
  const [accentColor, setAccentColorState] = useState(defaultAccent);
  const [isInitialized, setIsInitialized] = useState(false);
  
  // Load saved preferences
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const savedMode = await AsyncStorage.getItem(THEME_SETTINGS.mode);
        const savedAccent = await AsyncStorage.getItem(THEME_SETTINGS.accent);
        
        if (savedMode && ['light', 'dark', 'system'].includes(savedMode)) {
          setThemeModeState(savedMode as ThemeMode);
        }
        
        if (savedAccent && accentColors[savedAccent]) {
          setAccentColorState(savedAccent);
        }
        
        setIsInitialized(true);
      } catch (error) {
        console.error('Error loading theme settings:', error);
        setIsInitialized(true);
      }
    };
    
    loadSettings();
  }, []);
  
  // Save theme mode when it changes
  const setThemeMode = async (mode: ThemeMode) => {
    try {
      await AsyncStorage.setItem(THEME_SETTINGS.mode, mode);
      setThemeModeState(mode);
    } catch (error) {
      console.error('Error saving theme mode:', error);
    }
  };
  
  // Save accent color when it changes
  const setAccentColor = async (color: string) => {
    try {
      if (accentColors[color]) {
        await AsyncStorage.setItem(THEME_SETTINGS.accent, color);
        setAccentColorState(color);
      }
    } catch (error) {
      console.error('Error saving accent color:', error);
    }
  };
  
  // Toggle between light and dark mode
  const toggleTheme = () => {
    const newMode = themeMode === 'light' ? 'dark' : 'light';
    setThemeMode(newMode);
  };
  
  // Determine the active theme based on mode and system preference
  const isDarkMode = (() => {
    if (themeMode === 'system') {
      return systemColorScheme === 'dark';
    }
    return themeMode === 'dark';
  })();
  
  // Get the appropriate accent color based on theme
  const activeAccent = accentColors[accentColor] || accentColors[defaultAccent];
  const accentForTheme = isDarkMode ? activeAccent.dark : activeAccent.light;
  
  // Create the final theme by merging the base theme with any initialTheme props
  // and applying the current accent color
  const baseTheme = isDarkMode ? darkTheme : lightTheme;
  
  const theme: ThemeType = {
    ...baseTheme,
    ...initialTheme,
    colors: {
      ...baseTheme.colors,
      ...(initialTheme?.colors || {}),
      gradientStart: accentForTheme.start,
      gradientEnd: accentForTheme.end,
    },
    isDark: isDarkMode,
  };

  if (!isInitialized) {
    return null; // Don't render until theme is loaded
  }

  return (
    <ThemeContext.Provider
      value={{
        theme,
        themeMode,
        setThemeMode,
        accentColor,
        setAccentColor,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeProvider;