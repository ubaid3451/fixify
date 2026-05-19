import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { colors, typography, spacing, radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ArrowLeft, Star } from 'phosphor-react-native';
import Animated, { useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';
import { userStore } from '@/services/store';

export default function FeedbackScreen() {
  const router = useRouter();
  const { bookingId } = useLocalSearchParams<{ bookingId: string }>();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? colors.dark : colors.light;
  
  // Resolve target request from the store, falling back to a dummy match only if store is empty
  const booking = userStore.getRequests().find(r => r.id === bookingId) || {
    id: bookingId || "BKG-DEMO",
    providerName: "Ali AC Services",
    service: "AC Repair",
    quote: "1,800"
  };

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');

  const renderStars = () => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity 
            key={star} 
            onPress={() => setRating(star)}
            activeOpacity={0.7}
          >
            <Star 
              size={40} 
              color={star <= rating ? theme.accentWarm : theme.border} 
              weight={star <= rating ? 'fill' : 'regular'} 
              style={styles.starIcon}
            />
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bgBase }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={theme.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Rate Provider</Text>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          
          <View style={styles.providerInfo}>
            <Text style={[styles.providerName, { color: theme.textPrimary }]}>{booking.providerName}</Text>
            <Text style={[styles.serviceType, { color: theme.textSecondary }]}>{booking.service} · {booking.id}</Text>
          </View>

          <Text style={[styles.promptText, { color: theme.textPrimary }]}>How was the service?</Text>
          
          {renderStars()}

          <View style={[styles.inputContainer, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
            <TextInput
              style={[styles.input, { color: theme.textPrimary }]}
              placeholder="Leave a comment (optional)..."
              placeholderTextColor={theme.textDisabled}
              multiline
              numberOfLines={4}
              value={comment}
              onChangeText={setComment}
              textAlignVertical="top"
            />
          </View>
          
          <TouchableOpacity style={[styles.disputeButton]} onPress={() => router.push('/dispute')}>
            <Text style={[styles.disputeButtonText, { color: theme.accentDanger }]}>Report an Issue (Dispute)</Text>
          </TouchableOpacity>

        </ScrollView>

        <View style={[styles.footer, { backgroundColor: theme.bgBase, borderTopColor: theme.border }]}>
          <TouchableOpacity 
            style={[styles.submitButton, { backgroundColor: rating > 0 ? theme.accentPrimary : theme.border }]}
            disabled={rating === 0}
            onPress={() => {
              userStore.updateRequestStatus(booking.id, 'completed');
              const currentUser = userStore.getUser();
              const target = currentUser ? `/dashboard/${currentUser.role}` : '/dashboard/user';
              router.replace(target as any);
            }}
          >
            <Text style={[styles.submitButtonText, { color: colors.dark.bgBase }]}>Submit Feedback</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
  },
  backButton: { padding: spacing.xs },
  headerTitle: { ...typography.subtitle },
  scrollContent: {
    padding: spacing.safeMargin,
    alignItems: 'center',
  },
  providerInfo: {
    alignItems: 'center',
    marginBottom: spacing.xl,
    marginTop: spacing.md,
  },
  providerName: { ...typography.title, marginBottom: spacing.xs },
  serviceType: { ...typography.small },
  promptText: { ...typography.subtitle, marginBottom: spacing.lg },
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: spacing.xxl,
  },
  starIcon: {
    marginHorizontal: spacing.xs,
  },
  inputContainer: {
    width: '100%',
    borderWidth: 1.5,
    borderRadius: radius.md,
    padding: spacing.sm,
    minHeight: 120,
    marginBottom: spacing.lg,
  },
  input: {
    ...typography.body,
    flex: 1,
  },
  disputeButton: {
    padding: spacing.sm,
    marginTop: spacing.md,
  },
  disputeButtonText: { ...typography.small, textDecorationLine: 'underline' },
  footer: {
    padding: spacing.safeMargin,
    borderTopWidth: 1,
  },
  submitButton: {
    height: 52,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitButtonText: { ...typography.subtitle },
});
