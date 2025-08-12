import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Platform } from 'react-native';
import { useThemeContext } from '../../context/ThemeContext';
import ActionSheet from './ActionSheet';

interface DropdownProps {
  label: string;
  value: string;
  options: Array<{ label: string; value: string }>;
  onChange: (value: string) => void;
  onSearch?: (query: string) => void;
  onOpen?: () => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  searchable?: boolean;
  loading?: boolean;
  placeholderTextColor?: string;
}

export default function Dropdown({
  label,
  value,
  options,
  onChange,
  onSearch,
  onOpen,
  placeholder = 'Select an option',
  disabled = false,
  required = false,
  searchable = false,
  loading = false,
}: DropdownProps) {
  const { theme } = useThemeContext();
  const [visible, setVisible] = useState(false);

  const handleOpen = () => {
    if (!disabled) {
      console.log('Dropdown opened'); // ✅ Confirm tap is received
      setVisible(true);
      onOpen?.();
    }
  };

  const handleSearch = (query: string) => {
    onSearch?.(query);
  };

  const selectedOption = options.find(opt => opt.value === value);
  const displayText = selectedOption ? selectedOption.label : placeholder;

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
        {label}
        {required && <Text style={{ color: theme.colors.error }}> *</Text>}
      </Text>

      <TouchableOpacity
        style={[
          styles.dropdown,
          {
            backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
            opacity: disabled ? 0.5 : 1,
            borderColor: theme.colors.cardBorder,
            borderWidth: 1,
          },
        ]}
        onPress={handleOpen}
        disabled={disabled}
        activeOpacity={0.7}
      >
        <Text
          style={[
            styles.dropdownText,
            {
              color: value
                ? theme.colors.textPrimary
                : theme.isDark
                ? 'rgba(255, 255, 255, 0.5)'
                : 'rgba(0, 0, 0, 0.5)',
            },
          ]}
        >
          {loading ? 'Loading...' : displayText}
        </Text>
        {loading && (
          <ActivityIndicator
            size="small"
            color={theme.colors.textSecondary}
            style={styles.loader}
          />
        )}
      </TouchableOpacity>

      {/* DO NOT wrap in pointerEvents=box-none here */}
      <ActionSheet
        visible={visible}
        onClose={() => setVisible(false)}
        title={label}
        options={options}
        selectedValue={value}
        onSelect={(value) => {
          onChange(value);
          setVisible(false);
        }}
        onSearch={searchable ? handleSearch : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    marginBottom: 8,
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    padding: 12,
    height: 48,
  },
  dropdownText: {
    fontSize: 16,
    flex: 1,
  },
  loader: {
    marginLeft: 8,
  },
});