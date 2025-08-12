import React from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useThemeContext } from '../../context/ThemeContext';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { TriangleAlert as AlertTriangle } from 'lucide-react-native';

interface ConfirmationModalProps {
  visible: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  onConfirm: () => void;
  onCancel: () => void;
  isDestructive?: boolean;
  loading?: boolean;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  visible,
  title,
  message,
  confirmText,
  cancelText,
  onConfirm,
  onCancel,
  isDestructive = false,
  loading = false,
}) => {
  const { theme } = useThemeContext();

  const ModalBackground = Platform.OS === 'web' ? View : BlurView;
  const modalBackgroundProps = Platform.OS === 'web'
    ? { style: [styles.modalBackground, { backgroundColor: theme.colors.cardPrimary }] }
    : { 
        intensity: 50, 
        tint: theme.isDark ? "dark" : "light", 
        style: styles.modalBackground 
      };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <ModalBackground {...modalBackgroundProps}>
          <View style={styles.modalContent}>
            {isDestructive && (
              <View style={styles.iconContainer}>
                <AlertTriangle size={32} color={theme.colors.error} />
              </View>
            )}
            
            <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
              {title}
            </Text>
            
            <Text style={[styles.message, { color: theme.colors.textSecondary }]}>
              {message}
            </Text>
            
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[
                  styles.button,
                  styles.cancelButton,
                  { backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)' }
                ]}
                onPress={onCancel}
                disabled={loading}
              >
                <Text style={[styles.buttonText, { color: theme.colors.textPrimary }]}>
                  {cancelText}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.button,
                  isDestructive ? styles.destructiveButton : styles.confirmButton,
                  loading && styles.disabledButton
                ]}
                onPress={onConfirm}
                disabled={loading}
              >
                {isDestructive ? (
                  <LinearGradient
                    colors={['#EF4444', '#DC2626']}
                    style={StyleSheet.absoluteFill}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  />
                ) : (
                  <LinearGradient
                    colors={[theme.colors.gradientStart, theme.colors.gradientEnd]}
                    style={StyleSheet.absoluteFill}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  />
                )}
                <Text style={[styles.buttonText, styles.confirmButtonText]}>
                  {loading ? 'Processing...' : confirmText}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ModalBackground>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 20,
  },
  modalBackground: {
    borderRadius: 16,
    overflow: 'hidden',
    width: '100%',
    maxWidth: 400,
  },
  modalContent: {
    padding: 24,
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
    fontFamily: Platform.select({
      ios: 'Inter-Bold',
      android: 'Inter-Bold',
      default: 'Inter-Bold, sans-serif',
    }),
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
    fontFamily: Platform.select({
      ios: 'Inter-Regular',
      android: 'Inter-Regular',
      default: 'Inter-Regular, sans-serif',
    }),
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: 12,
  },
  button: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  confirmButton: {
    position: 'relative',
  },
  destructiveButton: {
    position: 'relative',
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Platform.select({
      ios: 'Inter-Bold',
      android: 'Inter-Bold',
      default: 'Inter-Bold, sans-serif',
    }),
  },
  confirmButtonText: {
    color: '#FFFFFF',
  },
});

export default ConfirmationModal;