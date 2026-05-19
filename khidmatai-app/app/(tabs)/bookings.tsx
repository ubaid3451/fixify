import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, typography, spacing, radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { CalendarBlank } from 'phosphor-react-native';
import { userStore } from '@/services/store';

export default function BookingsScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? colors.dark : colors.light;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bgBase }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>My Bookings</Text>
      </View>
      
      <View style={styles.container}>
        <View style={styles.emptyStateContainer}>
          <View style={[styles.iconCircle, { backgroundColor: theme.bgElevated }]}>
            <CalendarBlank size={48} color={theme.accentPrimary} weight="light" />
          </View>
          <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>No bookings yet</Text>
          <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
            When you book a service, it will appear here.
          </Text>
          
          <TouchableOpacity 
            style={[styles.primaryButton, { backgroundColor: theme.accentPrimary }]}
            onPress={() => {
              const user = userStore.getUser();
              if (user) {
                router.replace(`/dashboard/${user.role}`);
              } else {
                router.replace('/auth/login');
              }
            }}
          >
            <Text style={[styles.primaryButtonText, { color: colors.dark.bgBase }]}>
              {userStore.getUser()?.role === 'user' ? 'Find a Service' : 'Go to Portal'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    height: 60,
    justifyContent: 'center',
    paddingHorizontal: spacing.safeMargin,
  },
  headerTitle: { ...typography.hero, fontSize: 24 },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
  },
  emptyStateContainer: {
    alignItems: 'center',
    maxWidth: '80%',
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  emptyTitle: { ...typography.title, marginBottom: spacing.sm, textAlign: 'center' },
  emptySubtitle: { ...typography.body, textAlign: 'center', marginBottom: spacing.xxl },
  primaryButton: {
    paddingHorizontal: spacing.xl,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radius.md,
  },
  primaryButtonText: { ...typography.subtitle },
});
