import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, Alert, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, typography, spacing, radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ArrowLeft, Envelope, Lock } from 'phosphor-react-native';
import { userStore } from '@/services/store';

export default function LoginScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? colors.dark : colors.light;

  const [emailOrCnic, setEmailOrCnic] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user'); // Default role for demo convenience

  const handleLogin = () => {
    if (!emailOrCnic || !password) {
      Alert.alert("Missing Fields", "Please enter both Email/CNIC and Password.");
      return;
    }

    // Lookup user in registered list
    const users = userStore.getRegisteredUsers();
    const foundUser = users.find(
      u => (u.email.toLowerCase() === emailOrCnic.toLowerCase().trim() || u.cnic.trim() === emailOrCnic.trim()) && 
           u.password === password && 
           u.role === role
    );

    if (!foundUser) {
      Alert.alert("Login Failed", "Invalid credentials. Please verify your Email/CNIC, Password, and Role selection.");
      return;
    }

    // Set user data in global store
    userStore.setUser(foundUser);
    router.replace(`/dashboard/${role}`);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bgBase }]}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color={theme.textPrimary} />
          </TouchableOpacity>

          <View style={styles.header}>
            <Image 
              source={require('@/assets/images/logo.png')} 
              style={styles.logoImage}
              resizeMode="contain"
            />
            <Text style={[styles.title, { color: theme.textPrimary }]}>Welcome Back</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Login to your Fixify Account</Text>
            <Text style={[styles.quoteText, { color: theme.accentPrimary }]}>"Fixify: Any service, right now"</Text>
          </View>

          <View style={styles.form}>
            <View style={[styles.inputGroup, { backgroundColor: theme.bgSurface, borderColor: theme.border }]}>
              <Envelope size={20} color={theme.accentPrimary} style={styles.inputIcon} />
              <TextInput 
                style={[styles.input, { color: theme.textPrimary }]}
                placeholder="Email or CNIC"
                placeholderTextColor={theme.textDisabled}
                autoCapitalize="none"
                value={emailOrCnic}
                onChangeText={setEmailOrCnic}
              />
            </View>

            <View style={[styles.inputGroup, { backgroundColor: theme.bgSurface, borderColor: theme.border }]}>
              <Lock size={20} color={theme.accentPrimary} style={styles.inputIcon} />
              <TextInput 
                style={[styles.input, { color: theme.textPrimary }]}
                placeholder="Password"
                placeholderTextColor={theme.textDisabled}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
            </View>

            <Text style={[styles.label, { color: theme.textSecondary }]}>Login as:</Text>
            <View style={styles.roleContainer}>
              {[
                { id: 'user', name: 'Customer' },
                { id: 'electrician', name: 'Electrician' },
                { id: 'plumber', name: 'Plumber' },
                { id: 'mechanic', name: 'Mechanic' },
                { id: 'ac_repair', name: 'AC Repair' },
              ].map((r) => (
                <TouchableOpacity 
                  key={r.id}
                  style={[
                    styles.roleChip, 
                    { backgroundColor: theme.bgElevated, borderColor: theme.border },
                    role === r.id && { borderColor: theme.accentPrimary, backgroundColor: theme.bgSurface }
                  ]}
                  onPress={() => setRole(r.id)}
                >
                  <Text style={[
                    styles.roleText, 
                    { color: theme.textSecondary },
                    role === r.id && { color: theme.accentPrimary, fontWeight: 'bold' }
                  ]}>
                    {r.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity 
              style={[styles.primaryButton, { backgroundColor: theme.accentPrimary }]}
              onPress={handleLogin}
            >
              <Text style={[styles.primaryButtonText, { color: colors.dark.bgBase }]}>Login</Text>
            </TouchableOpacity>

            <View style={styles.footer}>
              <Text style={[styles.footerText, { color: theme.textSecondary }]}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => router.push('/auth/signup')}>
                <Text style={[styles.linkText, { color: theme.accentPrimary }]}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scrollContent: { padding: spacing.safeMargin },
  backButton: { marginBottom: spacing.lg },
  header: { marginBottom: spacing.xl, alignItems: 'center' },
  logoImage: {
    width: 100,
    height: 100,
    marginBottom: spacing.md,
  },
  title: { ...typography.hero, marginBottom: spacing.xs, textAlign: 'center' },
  subtitle: { ...typography.body, textAlign: 'center' },
  quoteText: { ...typography.micro, fontStyle: 'italic', marginTop: spacing.xs, textAlign: 'center' },
  form: { gap: spacing.md },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
  },
  inputIcon: { marginRight: spacing.sm },
  input: { flex: 1, ...typography.body },
  label: { ...typography.small, marginTop: spacing.sm, marginBottom: spacing.xs },
  roleContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  roleChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  roleText: { ...typography.micro },
  primaryButton: {
    height: 56,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  primaryButtonText: { ...typography.subtitle, fontWeight: 'bold' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.xl },
  footerText: { ...typography.body },
  linkText: { ...typography.body, fontWeight: 'bold' },
});
