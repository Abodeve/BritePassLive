import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Dimensions,
  TextInput,
  Platform,
  KeyboardAvoidingView,
  Pressable,
  FlatList,
} from 'react-native';
import { useThemeContext } from '../../context/ThemeContext';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const SHEET_HEIGHT = SCREEN_HEIGHT * 0.6;

interface ActionSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  options: Array<{ label: string; value: string }>;
  selectedValue?: string;
  onSelect: (value: string) => void;
  onSearch?: (query: string) => void;
}

export default function ActionSheet({
  visible,
  onClose,
  title,
  options,
  selectedValue,
  onSelect,
  onSearch,
}: ActionSheetProps) {
  const { theme } = useThemeContext();
  const [searchText, setSearchText] = useState('');

  const handleSearch = (text: string) => {
    setSearchText(text);
    onSearch?.(text);
  };

  const handleSelect = (value: string) => {
    onSelect(value);
    onClose();
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardAvoider}
        pointerEvents="box-none"
      >
        <Pressable
          style={[
            styles.backdrop,
            {
              backgroundColor: theme.isDark
                ? 'rgba(0, 0, 0, 0.5)'
                : 'rgba(0, 0, 0, 0.3)',
            },
          ]}
          onPress={onClose}
        />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: theme.colors.cardPrimary,
              borderTopColor: theme.colors.cardBorder,
              borderTopWidth: 1,
              borderLeftColor: theme.colors.cardBorder,
              borderLeftWidth: 1,
              borderRightColor: theme.colors.cardBorder,
              borderRightWidth: 1,
            },
          ]}
        >
          {title && (
            <View
              style={[styles.header, { borderBottomColor: theme.colors.divider }]}
            >
              <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
                {title}
              </Text>
            </View>
          )}

          <View style={styles.searchContainer}>
            <TextInput
              placeholder="Search..."
              placeholderTextColor={theme.colors.placeholder}
              value={searchText}
              onChangeText={handleSearch}
              style={[
                styles.searchInput,
                {
                  color: theme.colors.textPrimary,
                  backgroundColor: theme.isDark
                    ? 'rgba(255,255,255,0.05)'
                    : 'rgba(0,0,0,0.05)',
                  borderColor: theme.colors.cardBorder,
                },
              ]}
            />
          </View>

          <FlatList
            data={options}
            keyExtractor={(item) => item.value}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <TouchableOpacity
                activeOpacity={0.8}
                style={[
                  styles.option,
                  { borderBottomColor: theme.colors.divider },
                  item.value === selectedValue && {
                    backgroundColor: theme.isDark
                      ? 'rgba(34, 211, 238, 0.1)'
                      : 'rgba(34, 211, 238, 0.15)',
                  },
                ]}
                onPress={() => handleSelect(item.value)}
              >
                <Text
                  style={[
                    styles.optionText,
                    { color: theme.colors.textSecondary },
                    item.value === selectedValue && {
                      color: theme.colors.gradientEnd,
                      fontWeight: '600',
                    },
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <View style={styles.noResultsContainer}>
                <Text style={[styles.noResultsText, { color: theme.colors.textSecondary }]}>
                  No results found
                </Text>
              </View>
            }
            style={styles.list}
          />

          <TouchableOpacity
            style={[
              styles.cancelButton,
              { backgroundColor: theme.colors.cardSecondary },
            ]}
            onPress={onClose}
          >
            <Text style={[styles.cancelText, { color: theme.colors.textPrimary }]}>
              Cancel
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  keyboardAvoider: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: SHEET_HEIGHT,
    paddingBottom: Platform.OS === 'ios' ? 34 : 16,
    elevation: 10,
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  searchContainer: {
    paddingHorizontal: 16,
    marginVertical: 8,
  },
  searchInput: {
    height: 40,
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    fontSize: 16,
  },
  option: {
    padding: 16,
    borderBottomWidth: 1,
  },
  optionText: {
    fontSize: 16,
    textAlign: 'center',
  },
  noResultsContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  noResultsText: {
    fontSize: 14,
  },
  cancelButton: {
    padding: 16,
    marginTop: 8,
    marginHorizontal: 16,
    borderRadius: 12,
  },
  cancelText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  list: {
    maxHeight: SHEET_HEIGHT - 180,
  },
});