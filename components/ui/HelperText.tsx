import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useThemeContext } from '../../context/ThemeContext';

interface HelperTextProps {
  text: string;
  style?: any;
}

const HelperText: React.FC<HelperTextProps> = ({ text, style }) => {
  const { theme } = useThemeContext();
  
  return (
    <Text 
      style={[
        styles.helperText, 
        { color: theme.colors.textSecondary },
        style
      ]}
    >
      {text}
    </Text>
  );
};

const styles = StyleSheet.create({
  helperText: {
    fontSize: 14,
    marginTop: 4,
    marginBottom: 12,
    opacity: 0.8,
    lineHeight: 20,
  },
});

export default HelperText;