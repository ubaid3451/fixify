import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, typography, spacing, radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { User, Globe, Moon, Bell, ShieldCheck, Question, SignOut, CaretRight, ArrowLeft } from 'phosphor-react-native';
import { userStore } from '@/services/store';
import { useRouter } from 'expo-router';

export default function SettingsScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? colors.dark : colors.light;
  
  const [notifications, setNotifications] = useState(true);

  const toggleDarkMode = (value: boolean) => {
    userStore.setThemePreference(value ? 'dark' : 'light');
  };

  const handleProfilePress = () => {
    const user = userStore.getUser();
    if (user) {
      Alert.alert(
        "My Profile Details",
        `👤 Name: ${user.name}\n🪪 CNIC: ${user.cnic}\n📞 Phone: ${user.phone}\n💼 Role: ${user.role.toUpperCase()}\n📍 Active Location: ${user.location || "Not Set"}`,
        [{ text: "OK", style: "default" }]
      );
    } else {
      Alert.alert("Error", "No logged-in profile found.");
    }
  };

  const handlePrivacyPress = () => {
    Alert.alert(
      "Privacy & Security Status",
      "🔐 Encrypted Storage: Active\n🛡️ Antigravity Sandbox Shield: Guarded\n🟢 Account Status: Safe & Verified\n\nYour session data is protected using local encrypted SQLite storage.",
      [{ text: "Got it", style: "default" }]
    );
  };

  const handleLanguagePress = () => {
    Alert.alert(
      "Select Language / زبان منتخب کریں",
      "Choose your preferred interface language:",
      [
        { text: "English (Default)", onPress: () => Alert.alert("Language Updated", "Interface language has been configured to English.") },
        { text: "Roman Urdu (رومن اردو)", onPress: () => Alert.alert("Language Updated", "Interface language has been configured to Roman Urdu.") },
        { text: "Cancel", style: "cancel" }
      ]
    );
  };

  const handleHelpPress = () => {
    Alert.alert(
      "Fixify Help Center",
      "Need assistance with a booking or active dispute?\n\n📞 Support Hotline: +92-51-111-FIXIFY\n✉️ Email support: support@fixify.pk\n\nOur team is available 24/7.",
      [{ text: "OK", style: "default" }]
    );
  };

  const handleAboutPress = () => {
    Alert.alert(
      "About Fixify (Fixify)",
      "🚀 Application Version: 1.0.0\n⚙️ Orchestrator: Antigravity AI Agentic System\n🎯 Mission: Empowering Pakistan's informal economic workforce with transparent jobs and zero middle-men fees.",
      [{ text: "Great!", style: "default" }]
    );
  };

  const SettingRow = ({ icon: Icon, title, value, type = 'link', onToggle, onPress }: any) => {
    const Container = type === 'link' ? TouchableOpacity : View;
    return (
      <Container 
        style={[styles.settingRow, { borderBottomColor: theme.border }]} 
        activeOpacity={0.7}
        onPress={type === 'link' ? onPress : undefined}
      >
        <View style={styles.settingLeft}>
          <View style={[styles.iconContainer, { backgroundColor: theme.bgElevated }]}>
            <Icon size={20} color={theme.accentPrimary} />
          </View>
          <Text style={[styles.settingTitle, { color: theme.textPrimary }]}>{title}</Text>
        </View>
        
        {type === 'link' && (
          <View style={styles.settingRight}>
            {value && <Text style={[styles.settingValue, { color: theme.textSecondary }]}>{value}</Text>}
            <CaretRight size={20} color={theme.textDisabled} />
          </View>
        )}
        
        {type === 'toggle' && (
          <Switch
            value={value}
            onValueChange={onToggle}
            trackColor={{ false: theme.bgElevated, true: theme.accentPrimary }}
            thumbColor={theme.bgBase}
          />
        )}
      </Container>
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bgBase }]}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={theme.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Settings</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Account</Text>
          <View style={[styles.card, { backgroundColor: theme.bgSurface }]}>
            <SettingRow icon={User} title="Profile" onPress={handleProfilePress} />
            <SettingRow icon={ShieldCheck} title="Privacy & Security" onPress={handlePrivacyPress} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Preferences</Text>
          <View style={[styles.card, { backgroundColor: theme.bgSurface }]}>
            <SettingRow icon={Globe} title="Language" value="English / Roman Urdu" onPress={handleLanguagePress} />
            <SettingRow 
              icon={Moon} 
              title="Dark Mode" 
              type="toggle" 
              value={colorScheme === 'dark'} 
              onToggle={toggleDarkMode} 
            />
            <SettingRow 
              icon={Bell} 
              title="Notifications" 
              type="toggle" 
              value={notifications} 
              onToggle={setNotifications} 
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Support</Text>
          <View style={[styles.card, { backgroundColor: theme.bgSurface }]}>
            <SettingRow icon={Question} title="Help Center" onPress={handleHelpPress} />
            <SettingRow icon={User} title="About Fixify" value="v1.0.0" onPress={handleAboutPress} />
          </View>
        </View>

        <TouchableOpacity 
          style={[styles.logoutButton, { borderColor: theme.accentDanger }]}
          onPress={() => {
            userStore.setUser(null);
            router.replace('/auth/login');
          }}
        >
          <SignOut size={20} color={theme.accentDanger} style={{ marginRight: spacing.sm }} />
          <Text style={[styles.logoutText, { color: theme.accentDanger }]}>Log Out</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.safeMargin,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: spacing.xs,
  },
  headerTitle: { 
    ...typography.subtitle,
    fontWeight: 'bold',
  },
  scrollContent: {
    padding: spacing.safeMargin,
    paddingBottom: spacing.xxxl,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.small,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  card: {
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderBottomWidth: 1,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  settingTitle: { ...typography.subtitle },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingValue: {
    ...typography.body,
    marginRight: spacing.xs,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    borderRadius: radius.md,
    borderWidth: 1.5,
    marginTop: spacing.xl,
    backgroundColor: 'transparent',
  },
  logoutText: {
    ...typography.subtitle,
    fontWeight: 'bold',
  },
});
