import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  User,
  Bell,
  LogOut,
  ChevronRight,
  CreditCard,
  CircleHelp as HelpCircle,
  Moon,
  Shield,
  MessageSquare,
} from 'lucide-react-native';
import { router } from 'expo-router';
import { useThemeContext } from '../../../context/ThemeContext';
import { useLevel } from '../../../context/LevelContext';
import { useProfile } from '../../../hooks/useProfile';
import GlassCard from '../../../components/ui/GlassCard';
import { useToast } from '../../../context/ToastContext';
import BackButton from '../../../components/ui/BackButton';

const SETTINGS_OPTIONS = [
  {
    id: 'profile',
    title: 'Edit Profile',
    subtitle: 'Update your personal information',
    icon: User,
    onPress: () => router.push('/(tabs)/edit-profile'),
  },
  {
    id: 'notifications',
    title: 'Notifications',
    subtitle: 'Manage your alert preferences',
    icon: Bell,
    onPress: () => router.push('/(tabs)/notifications'),
  },
  {
    id: 'theme',
    title: 'Theme Settings',
    subtitle: 'Switch between light and dark mode',
    icon: Moon,
    onPress: () => router.push('/(tabs)/settings/theme'),
  },
  {
    id: 'subscription',
    title: 'Subscription',
    subtitle: 'Manage your subscription',
    icon: CreditCard,
    onPress: () => router.push('/(tabs)/settings/subscription'),
  },
  {
    id: 'privacy',
    title: 'Privacy & Security',
    subtitle: 'Manage your data and account security',
    icon: Shield,
    onPress: () => router.push('/(tabs)/settings/privacy'),
  },
  {
    id: 'help',
    title: 'Help & Support',
    subtitle: 'Get assistance and contact support',
    icon: HelpCircle,
    onPress: () => router.push('/(tabs)/settings/help'),
  },
  {
    id: 'feedback',
    title: 'Send Feedback',
    subtitle: 'Share your thoughts and suggestions',
    icon: MessageSquare,
    onPress: () => router.push('/(tabs)/settings/feedback'),
  },
];

export default function SettingsScreen() {
  const { theme } = useThemeContext();
  const toast = useToast();
  const isWeb = Platform.OS === 'web';

  const handleSettingPress = (option) => {
    try {
      option.onPress?.();
    } catch (error) {
      console.error('Navigation error:', error);
      toast.showToast('Navigation failed', 'error');
    }
  };

  const renderItem = ({ item, index }) => (
    <TouchableOpacity
      key={item.id}
      style={[
        styles.settingItem,
        index < SETTINGS_OPTIONS.length - 1 && styles.itemBorder,
        { borderBottomColor: theme.colors.divider },
      ]}
      onPress={() => handleSettingPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.settingIconContainer}>
        <LinearGradient
          colors={[theme.colors.gradientStart, theme.colors.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.iconBackground}
        >
          <item.icon color="white" size={20} />
        </LinearGradient>
      </View>
      <View style={styles.settingContent}>
        <Text style={[styles.settingTitle, { color: theme.colors.textPrimary }]}>{item.title}</Text>
        <Text style={[styles.settingSubtitle, { color: theme.colors.textSecondary }]}>{item.subtitle}</Text>
      </View>
      <ChevronRight color={theme.colors.textSecondary} size={20} />
    </TouchableOpacity>
  );

  const renderFooter = () => (
    <View>
      <GlassCard style={{ marginTop: 20 }}>
        <TouchableOpacity style={styles.settingItem} onPress={() => router.replace('/auth/entry')} activeOpacity={0.7}>
          <View style={styles.settingIconContainer}>
            <LinearGradient
              colors={[theme.colors.error, theme.colors.error]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.iconBackground}
            >
              <LogOut color="white" size={20} />
            </LinearGradient>
          </View>
          <View style={styles.settingContent}>
            <Text style={[styles.settingTitle, { color: theme.colors.error }]}>Sign Out</Text>
            <Text style={[styles.settingSubtitle, { color: theme.colors.textSecondary }]}>Log out of your account</Text>
          </View>
          <ChevronRight color={theme.colors.error} size={20} />
        </TouchableOpacity>
      </GlassCard>
    </View>
  );

  const renderContent = () => (
    <>
      {SETTINGS_OPTIONS.map((item, index) => renderItem({ item, index }))}
      {renderFooter()}
    </>
  );

  if (isWeb) {
    return (
      <ScrollView
        style={[
          styles.container,
          { backgroundColor: theme.colors.background },
          {
            scrollbarWidth: 'none',       // Firefox
            msOverflowStyle: 'none',      // IE10+
          },
        ]}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ display: 'none' }} />

        <LinearGradient
          colors={[theme.colors.gradientStart, 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 0.6 }}
          style={styles.headerGradient}
        />

        <BackButton />

        <View style={styles.headerContainer}>
          <View style={styles.headerTitleContainer}>
            <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Settings</Text>
          </View>
        </View>

        <GlassCard style={{ marginHorizontal: 20, marginTop: 10 }}>
          {renderContent()}
        </GlassCard>
      </ScrollView>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <LinearGradient
        colors={[theme.colors.gradientStart, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 0.6 }}
        style={styles.headerGradient}
      />
      <BackButton />
      <View style={styles.headerContainer}>
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Settings</Text>
        </View>
      </View>
      <GlassCard style={{ marginHorizontal: 20, marginTop: 10 }}>
        <FlatList
          data={SETTINGS_OPTIONS}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          ListFooterComponent={renderFooter}
          contentContainerStyle={{ paddingBottom: 140 }}
          showsVerticalScrollIndicator={false}
        />
      </GlassCard>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 180,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 60,
  },
  headerTitleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Platform.OS === 'android' ? 20 : 16,
  },
  itemBorder: {
    borderBottomWidth: 1,
  },
  settingIconContainer: {
    marginRight: 16,
  },
  iconBackground: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  settingSubtitle: {
    fontSize: 13,
  },
});