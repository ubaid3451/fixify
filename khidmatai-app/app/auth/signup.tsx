import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, Alert, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, typography, spacing, radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ArrowLeft, User, Envelope, IdentificationCard, Phone, Lock } from 'phosphor-react-native';
import { userStore } from '@/services/store';
import { api } from '@/services/api';

const ROLES = [
  { id: 'user', name: 'Customer' },
  { id: 'electrician', name: 'Electrician' },
  { id: 'plumber', name: 'Plumber' },
  { id: 'mechanic', name: 'Mechanic' },
  { id: 'ac_repair', name: 'AC Repair' },
];

export default function SignupScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? colors.dark : colors.light;

  const [form, setForm] = useState({
    name: '',
    email: '',
    cnic: '',
    phone: '',
    password: '',
    role: 'user',
  });

  const handleSignup = () => {
    if (!form.name || !form.email || !form.cnic || !form.phone || !form.password) {
      Alert.alert("Missing Fields", "Please fill in all required fields including password.");
      return;
    }
    // Set authenticated user in the global store using registration method
    const result = userStore.registerUser({
      name: form.name,
      email: form.email,
      cnic: form.cnic,
      phone: form.phone,
      password: form.password,
      role: form.role,
    });

    if (!result.success) {
      Alert.alert("Registration Failed", result.error || "Duplicate identifier found.");
      return;
    }

    if (form.role !== 'user') {
      let categoryName = '';
      if (form.role === 'ac_repair') categoryName = 'AC Repair';
      else if (form.role === 'plumber') categoryName = 'Plumber';
      else if (form.role === 'electrician') categoryName = 'Electrician';
      else if (form.role === 'mechanic') categoryName = 'Mechanic';
      else categoryName = form.role;

      api.registerProvider({
        provider_id: `prov-${form.cnic}`,
        name: form.name,
        category: [categoryName],
        area: 'G-13, Islamabad',
        base_rate_pkr: 1000,
      }).catch(err => {
        console.warn("Failed to sync manually registered provider to backend:", err);
      });
    }

    router.replace(`/dashboard/${form.role}`);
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
            <Text style={[styles.title, { color: theme.textPrimary }]}>Create Account</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Join Fixify Service Network</Text>
            <Text style={[styles.quoteText, { color: theme.accentPrimary }]}>"Fixify: Any service, right now"</Text>
          </View>

          <View style={styles.form}>
            <View style={[styles.inputGroup, { backgroundColor: theme.bgSurface, borderColor: theme.border }]}>
              <User size={20} color={theme.accentPrimary} style={styles.inputIcon} />
              <TextInput 
                style={[styles.input, { color: theme.textPrimary }]}
                placeholder="Full Name"
                placeholderTextColor={theme.textDisabled}
                value={form.name}
                onChangeText={(v) => setForm({...form, name: v})}
              />
            </View>

            <View style={[styles.inputGroup, { backgroundColor: theme.bgSurface, borderColor: theme.border }]}>
              <Envelope size={20} color={theme.accentPrimary} style={styles.inputIcon} />
              <TextInput 
                style={[styles.input, { color: theme.textPrimary }]}
                placeholder="Email Address"
                placeholderTextColor={theme.textDisabled}
                keyboardType="email-address"
                autoCapitalize="none"
                value={form.email}
                onChangeText={(v) => setForm({...form, email: v})}
              />
            </View>

            <View style={[styles.inputGroup, { backgroundColor: theme.bgSurface, borderColor: theme.border }]}>
              <IdentificationCard size={20} color={theme.accentPrimary} style={styles.inputIcon} />
              <TextInput 
                style={[styles.input, { color: theme.textPrimary }]}
                placeholder="CNIC Number (Unique)"
                placeholderTextColor={theme.textDisabled}
                keyboardType="numeric"
                value={form.cnic}
                onChangeText={(v) => setForm({...form, cnic: v})}
              />
            </View>

            <View style={[styles.inputGroup, { backgroundColor: theme.bgSurface, borderColor: theme.border }]}>
              <Phone size={20} color={theme.accentPrimary} style={styles.inputIcon} />
              <TextInput 
                style={[styles.input, { color: theme.textPrimary }]}
                placeholder="Phone Number"
                placeholderTextColor={theme.textDisabled}
                keyboardType="phone-pad"
                value={form.phone}
                onChangeText={(v) => setForm({...form, phone: v})}
              />
            </View>

            <View style={[styles.inputGroup, { backgroundColor: theme.bgSurface, borderColor: theme.border }]}>
              <Lock size={20} color={theme.accentPrimary} style={styles.inputIcon} />
              <TextInput 
                style={[styles.input, { color: theme.textPrimary }]}
                placeholder="Password"
                placeholderTextColor={theme.textDisabled}
                secureTextEntry
                value={form.password}
                onChangeText={(v) => setForm({...form, password: v})}
              />
            </View>

            <Text style={[styles.label, { color: theme.textSecondary }]}>Register as:</Text>
            <View style={styles.roleContainer}>
              {ROLES.map((role) => (
                <TouchableOpacity 
                  key={role.id}
                  style={[
                    styles.roleChip, 
                    { backgroundColor: theme.bgElevated, borderColor: theme.border },
                    form.role === role.id && { borderColor: theme.accentPrimary, backgroundColor: theme.bgSurface }
                  ]}
                  onPress={() => setForm({...form, role: role.id})}
                >
                  <Text style={[
                    styles.roleText, 
                    { color: theme.textSecondary },
                    form.role === role.id && { color: theme.accentPrimary, fontWeight: 'bold' }
                  ]}>
                    {role.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity 
              style={[styles.primaryButton, { backgroundColor: theme.accentPrimary }]}
              onPress={handleSignup}
            >
              <Text style={[styles.primaryButtonText, { color: colors.dark.bgBase }]}>Sign Up</Text>
            </TouchableOpacity>

            <View style={styles.footer}>
              <Text style={[styles.footerText, { color: theme.textSecondary }]}>Already have an account? </Text>
              <TouchableOpacity onPress={() => router.push('/auth/login')}>
                <Text style={[styles.linkText, { color: theme.accentPrimary }]}>Login</Text>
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
