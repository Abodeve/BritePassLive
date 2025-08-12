import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Dimensions,
  Platform,
} from 'react-native';
import { CircleHelp as HelpCircle } from 'lucide-react-native';
import { useThemeContext } from '../../context/ThemeContext';

interface TooltipProps {
  content: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  size?: 'small' | 'medium' | 'large';
  style?: any;
  children?: React.ReactNode;
}

export default function Tooltip({ 
  content, 
  position = 'top', 
  size = 'medium', 
  style,
  children 
}: TooltipProps) {
  const { theme } = useThemeContext();
  const [visible, setVisible] = useState(false);
  const [triggerLayout, setTriggerLayout] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

  const showTooltip = () => setVisible(true);
  const hideTooltip = () => setVisible(false);

  const onLayout = (event: any) => {
    const { x, y, width, height } = event.nativeEvent.layout;
    setTriggerLayout({ x, y, width, height });
  };

  const getTooltipStyle = () => {
    const tooltipWidth = Math.min(250, screenWidth - 40);
    const tooltipHeight = size === 'small' ? 40 : size === 'large' ? 80 : 60;
    
    let tooltipX = triggerLayout.x + triggerLayout.width / 2 - tooltipWidth / 2;
    let tooltipY = triggerLayout.y;

    // Adjust position based on prop
    switch (position) {
      case 'top':
        tooltipY = triggerLayout.y - tooltipHeight - 10;
        break;
      case 'bottom':
        tooltipY = triggerLayout.y + triggerLayout.height + 10;
        break;
      case 'left':
        tooltipX = triggerLayout.x - tooltipWidth - 10;
        tooltipY = triggerLayout.y + triggerLayout.height / 2 - tooltipHeight / 2;
        break;
      case 'right':
        tooltipX = triggerLayout.x + triggerLayout.width + 10;
        tooltipY = triggerLayout.y + triggerLayout.height / 2 - tooltipHeight / 2;
        break;
    }

    // Keep tooltip within screen bounds
    tooltipX = Math.max(10, Math.min(tooltipX, screenWidth - tooltipWidth - 10));
    tooltipY = Math.max(10, Math.min(tooltipY, screenHeight - tooltipHeight - 10));

    return {
      position: 'absolute' as const,
      left: tooltipX,
      top: tooltipY,
      width: tooltipWidth,
      minHeight: tooltipHeight,
    };
  };

  const iconSize = size === 'small' ? 16 : size === 'large' ? 24 : 20;

  return (
    <View style={style}>
      <TouchableOpacity
        onPress={showTooltip}
        onLayout={onLayout}
        style={styles.trigger}
      >
        {children || (
          <HelpCircle 
            size={iconSize} 
            color={theme.colors.textSecondary} 
          />
        )}
      </TouchableOpacity>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={hideTooltip}
      >
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={hideTooltip}
        >
          <View style={[
            styles.tooltip,
            getTooltipStyle(),
            {
              backgroundColor: theme.isDark ? '#1F2937' : '#374151',
              shadowColor: theme.colors.shadow,
            }
          ]}>
            <Text style={[
              styles.tooltipText,
              {
                color: '#FFFFFF',
                fontSize: size === 'small' ? 12 : size === 'large' ? 16 : 14,
                fontFamily: Platform.select({
                  ios: 'Inter-Regular',
                  android: 'Inter-Regular',
                  default: 'Inter-Regular, sans-serif'
                })
              }
            ]}>
              {content}
            </Text>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  trigger: {
    padding: 4,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  tooltip: {
    borderRadius: 8,
    padding: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  tooltipText: {
    textAlign: 'center',
    lineHeight: 20,
  },
});