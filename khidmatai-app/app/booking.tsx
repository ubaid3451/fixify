import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { colors, typography, spacing, radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { CheckCircle, CalendarPlus, ShareNetwork, BellRinging } from 'phosphor-react-native';
import * as Haptics from 'expo-haptics';

export default function BookingConfirmationScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? colors.dark : colors.light;
  const { providerId, providerName, quote, service, location } = useLocalSearchParams<{ 
    providerId: string, 
    providerName: string, 
    quote: string, 
    service: string, 
    location: string 
  }>();

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bgBase }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        <Animated.View entering={ZoomIn.duration(800)} style={styles.heroArea}>
          <CheckCircle size={64} color={theme.accentPrimary} weight="fill" style={styles.heroIcon} />
          <Text style={[styles.heroText, { color: theme.textPrimary }]}>Booking Confirmed</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).duration(500)} style={[styles.receiptCard, { backgroundColor: theme.bgSurface }]}>
          <View style={[styles.receiptHeader, { borderBottomColor: theme.border }]}>
            <Text style={[styles.receiptTitle, { color: theme.textPrimary }]}>📋 BOOKING RECEIPT</Text>
            <Text style={[styles.receiptId, { color: theme.textSecondary }]}>ID: BKG-20260514-{Math.floor(Math.random() * 900) + 100}</Text>
          </View>

          <View style={styles.receiptBody}>
            <View style={styles.receiptRow}>
              <Text style={[styles.receiptLabel, { color: theme.textSecondary }]}>Service:</Text>
              <Text style={[styles.receiptValue, { color: theme.textPrimary }]}>{service || 'AC Repair'}</Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={[styles.receiptLabel, { color: theme.textSecondary }]}>Provider:</Text>
              <Text style={[styles.receiptValue, { color: theme.textPrimary }]}>{providerName || 'Ali AC Services'}</Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={[styles.receiptLabel, { color: theme.textSecondary }]}>Date:</Text>
              <Text style={[styles.receiptValue, { color: theme.textPrimary }]}>May 15, 2026</Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={[styles.receiptLabel, { color: theme.textSecondary }]}>Time:</Text>
              <Text style={[styles.receiptValue, { color: theme.textPrimary }]}>10:00 AM</Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={[styles.receiptLabel, { color: theme.textSecondary }]}>Location:</Text>
              <Text style={[styles.receiptValue, { color: theme.textPrimary }]}>{location || 'G-13, Islamabad'}</Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={[styles.receiptLabel, { color: theme.textSecondary }]}>Quote:</Text>
              <Text style={[styles.receiptValue, { color: theme.accentPrimary, fontFamily: 'Sora_600SemiBold' }]}>PKR {quote || '1,800'}</Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(600).duration(500)} style={styles.actionsContainer}>
          <TouchableOpacity style={[styles.secondaryButton, { borderColor: theme.border }]}>
            <CalendarPlus size={20} color={theme.textPrimary} />
            <Text style={[styles.secondaryButtonText, { color: theme.textPrimary }]}>Add to Calendar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.secondaryButton, { borderColor: theme.border }]}>
            <ShareNetwork size={20} color={theme.textPrimary} />
            <Text style={[styles.secondaryButtonText, { color: theme.textPrimary }]}>Share Receipt</Text>
          </TouchableOpacity>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(900).duration(500)} style={styles.reminderBanner}>
          <BellRinging size={20} color={theme.accentWarm} />
          <Text style={[styles.reminderText, { color: theme.textSecondary }]}>Reminder set for 9:00 AM</Text>
        </Animated.View>

        <View style={styles.spacer} />

        <Animated.View entering={FadeInDown.delay(1200).duration(500)}>
          <TouchableOpacity 
            style={[styles.primaryButton, { backgroundColor: theme.accentPrimary }]}
            onPress={() => router.push('/status')}
          >
            <Text style={[styles.primaryButtonText, { color: colors.dark.bgBase }]}>Track Service Status →</Text>
          </TouchableOpacity>
        </Animated.View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scrollContent: {
    padding: spacing.safeMargin,
    flexGrow: 1,
  },
  heroArea: {
    alignItems: 'center',
    marginVertical: spacing.xl,
  },
  heroIcon: {
    marginBottom: spacing.md,
  },
  heroText: {
    ...typography.title,
  },
  receiptCard: {
    borderRadius: radius.md,
    marginBottom: spacing.lg,
  },
  receiptHeader: {
    padding: spacing.md,
    borderBottomWidth: 1,
  },
  receiptTitle: {
    ...typography.subtitle,
    marginBottom: spacing.xs,
  },
  receiptId: {
    ...typography.micro,
  },
  receiptBody: {
    padding: spacing.md,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  receiptLabel: {
    ...typography.small,
  },
  receiptValue: {
    ...typography.body,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.sm,
    marginHorizontal: spacing.xs,
  },
  secondaryButtonText: {
    ...typography.small,
    marginLeft: spacing.xs,
  },
  reminderBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reminderText: {
    ...typography.small,
    marginLeft: spacing.sm,
  },
  spacer: { flex: 1, minHeight: spacing.xl },
  primaryButton: {
    height: 52,
    borderRadius: radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButtonText: {
    ...typography.subtitle,
  },
});
