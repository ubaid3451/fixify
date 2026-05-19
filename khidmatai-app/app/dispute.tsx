import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, typography, spacing, radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { X, WarningCircle } from 'phosphor-react-native';
import * as Haptics from 'expo-haptics';

export default function DisputeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? colors.dark : colors.light;
  
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [description, setDescription] = useState('');

  const disputeTypes = [
    'Provider No-Show',
    'Price Disagreement',
    'Poor Quality of Service',
    'Unprofessional Behavior',
    'Other Issue'
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.bgSurface }]}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Report an Issue</Text>
        <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
          <X size={24} color={theme.textPrimary} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={[styles.warningBanner, { backgroundColor: 'rgba(255, 77, 77, 0.1)', borderColor: theme.accentDanger }]}>
            <WarningCircle size={20} color={theme.accentDanger} style={{ marginRight: spacing.xs }} />
            <Text style={[styles.warningText, { color: theme.accentDanger }]}>
              Our AI dispute agent will review your case and may issue a refund or find an alternative provider.
            </Text>
          </View>

          <Text style={[styles.label, { color: theme.textPrimary }]}>What went wrong?</Text>
          <View style={styles.typesContainer}>
            {disputeTypes.map((type) => (
              <TouchableOpacity 
                key={type}
                style={[
                  styles.typeChip, 
                  { 
                    backgroundColor: selectedType === type ? theme.accentDanger : theme.bgElevated,
                    borderColor: selectedType === type ? theme.accentDanger : theme.border
                  }
                ]}
                onPress={() => setSelectedType(type)}
              >
                <Text style={[
                  styles.typeText, 
                  { color: selectedType === type ? colors.dark.bgBase : theme.textSecondary }
                ]}>
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.label, { color: theme.textPrimary }]}>Details</Text>
          <View style={[styles.inputContainer, { backgroundColor: theme.bgElevated, borderColor: theme.border }]}>
            <TextInput
              style={[styles.input, { color: theme.textPrimary }]}
              placeholder="Describe the issue in English or Roman Urdu..."
              placeholderTextColor={theme.textDisabled}
              multiline
              numberOfLines={5}
              value={description}
              onChangeText={setDescription}
              textAlignVertical="top"
            />
          </View>

        </ScrollView>

        <View style={[styles.footer, { borderTopColor: theme.border }]}>
          <TouchableOpacity 
            style={[styles.submitButton, { backgroundColor: selectedType ? theme.accentDanger : theme.border }]}
            disabled={!selectedType}
            onPress={() => {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
              // Simulate API call and resolution
              alert("Dispute logged. The AI Dispute Agent is reviewing your case.");
              router.back();
            }}
          >
            <Text style={[styles.submitButtonText, { color: colors.dark.textPrimary }]}>Submit Dispute</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.safeMargin,
    borderBottomWidth: 1,
  },
  closeButton: { padding: spacing.xs },
  headerTitle: { ...typography.subtitle },
  scrollContent: {
    padding: spacing.safeMargin,
  },
  warningBanner: {
    flexDirection: 'row',
    padding: spacing.md,
    borderRadius: radius.md,
    borderLeftWidth: 3,
    marginBottom: spacing.xl,
  },
  warningText: { ...typography.small, flex: 1 },
  label: { ...typography.subtitle, marginBottom: spacing.md },
  typesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  typeChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 9999,
    borderWidth: 1,
  },
  typeText: { ...typography.small },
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
