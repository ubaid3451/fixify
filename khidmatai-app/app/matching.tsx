import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { colors, typography, spacing, radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

import { ArrowLeft, Star, CheckCircle, Warning } from 'phosphor-react-native';
import { api, Provider, RequestResponse } from '@/services/api';
import AgentReasoningBanner from '@/components/AgentReasoningBanner';
import { userStore } from '@/services/store';

export default function MatchingScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? colors.dark : colors.light;
  const { service, location, traceId } = useLocalSearchParams<{ service: string, location: string, traceId: string }>();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<RequestResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProviders = async () => {
      // Map service queries to the role keys
      const sLower = (service || '').toLowerCase();
      let roleKey = '';
      if (sLower.includes('electr')) roleKey = 'electrician';
      else if (sLower.includes('plumb')) roleKey = 'plumber';
      else if (sLower.includes('ac') || sLower.includes('air')) roleKey = 'ac_repair';
      else if (sLower.includes('mechan')) roleKey = 'mechanic';

      // Build mock list from local store
      const localProviders: Provider[] = userStore.getRegisteredUsers()
        .filter(u => u.role === roleKey)
        .map((u, i) => ({
          provider_id: `prov-${u.cnic}`,
          name: u.name,
          distance_km: 1.5 + i * 0.8,
          travel_time_min: 7 + i * 5,
          rating: 5.0,
          reviews_count: 0,
          available_slot: "Now",
          match_score: 99 - i * 3,
          reasoning: `Highly recommended registered ${service || 'service'} provider near your location.`,
          quote_pkr: 1500 + i * 500,
          quote_breakdown: {
            base_rate: 1200,
            distance: 200,
            urgency: 100,
            discount: 0
          }
        }));

      try {
        setLoading(true);
        const result = await api.request(`${service} in ${location}`);
        
        // If backend returned providers, we merge them with our live memory registered ones!
        if (result && result.providers && result.providers.length > 0) {
          // Filter out duplicates if the backend already returns the registered provider's name
          const merged = [...localProviders];
          result.providers.forEach(p => {
            if (!merged.some(m => m.name.toLowerCase() === p.name.toLowerCase())) {
              merged.push(p);
            }
          });
          setData({
            ...result,
            providers: merged
          });
        } else {
          setData({
            intent: {
              service_type: service || 'Service',
              location: location || 'Islamabad',
              time: 'Now',
              confidence_score: 0.95
            },
            providers: localProviders,
            agent_trace_id: 'local-trace-id',
            confidence_score: 0.95
          });
        }
      } catch (err) {
        console.log("Backend not running or error, falling back to registered user store: ", err);
        // Fallback to local memory registered providers completely if backend is offline
        setData({
          intent: {
            service_type: service || 'Service',
            location: location || 'Islamabad',
            time: 'Now',
            confidence_score: 0.95
          },
          providers: localProviders,
          agent_trace_id: 'local-trace-id',
          confidence_score: 0.95
        });
      } finally {
        setLoading(false);
      }
    };

    fetchProviders();
  }, [service, location]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bgBase }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.accentPrimary} />
          <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
            Matching Agent is scoring providers...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bgBase }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={theme.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTitles}>
          <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Provider Matches</Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>{location} · {service}</Text>
        </View>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Agent Reasoning Banner */}
        <AgentReasoningBanner 
          reasoning="Ranking by: distance, rating, availability, specialization. Ali AC Services is preferred due to proximity and specialized tools."
          confidenceScore={data?.confidence_score}
        />

        {/* Filters */}
        <View style={styles.filterRow}>
          <Text style={[styles.filterLabel, { color: theme.textSecondary }]}>Sort:</Text>
          <TouchableOpacity style={[styles.filterChip, { backgroundColor: theme.bgElevated }]}>
            <Text style={[styles.filterChipText, { color: theme.textPrimary }]}>Distance ▼</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.filterChip, { backgroundColor: theme.bgElevated }]}>
            <Text style={[styles.filterChipText, { color: theme.textPrimary }]}>Rating</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.filterChip, { backgroundColor: theme.bgElevated }]}>
            <Text style={[styles.filterChipText, { color: theme.textPrimary }]}>Price</Text>
          </TouchableOpacity>
        </View>

        {/* Provider Cards */}
        {!data || data.providers.length === 0 ? (
          <View style={{ alignItems: 'center', marginTop: spacing.xxxl }}>
            <Warning size={48} color={theme.accentWarm} weight="light" />
            <Text style={[{ ...typography.title, color: theme.textPrimary, marginBottom: spacing.sm }]}>No providers found</Text>
            <Text style={[{ ...typography.body, color: theme.textSecondary, textAlign: 'center' }]}>
              Try adjusting your requirements.
            </Text>
          </View>
        ) : (
          data.providers.map((provider, index) => (
            <View 
              key={provider.provider_id} 
              style={[styles.providerCard, { backgroundColor: theme.bgSurface }]}
            >
              {index === 0 && (
                <View style={[styles.bestMatchBadge, { backgroundColor: 'rgba(0, 212, 164, 0.15)' }]}>
                  <Star size={12} weight="fill" color={theme.accentPrimary} style={{ marginRight: 4 }} />
                  <Text style={[styles.bestMatchText, { color: theme.accentPrimary }]}>BEST MATCH</Text>
                </View>
              )}

              <Text style={[styles.providerName, { color: theme.textPrimary }]}>{provider.name}</Text>
              
              <View style={styles.metaRow}>
                <Text style={[styles.metaText, { color: theme.textSecondary }]}>
                  {provider.distance_km} km · {provider.travel_time_min} min · {location}
                </Text>
              </View>

              <View style={styles.metaRow}>
                <Star size={16} weight="fill" color={theme.accentWarm} />
                <Text style={[styles.ratingText, { color: theme.textPrimary }]}>{provider.rating}</Text>
                <Text style={[styles.reviewsText, { color: theme.textSecondary }]}>({provider.reviews_count} reviews)</Text>
              </View>

              <View style={styles.metaRow}>
                <CheckCircle size={16} color={theme.accentPrimary} />
                <Text style={[styles.availabilityText, { color: theme.textPrimary }]}>Available {provider.available_slot}</Text>
              </View>

              <Text style={[styles.quoteText, { color: theme.textPrimary }]}>PKR {provider.quote_pkr} estimated</Text>

              <TouchableOpacity 
                style={[styles.selectButton, { backgroundColor: theme.accentPrimary }]}
                onPress={async () => {
                  try {
                    const currentUser = userStore.getUser() || { name: 'Demo Customer', phone: '0300-1234567', location: 'G-13, Islamabad' };
                    // Actually call the backend to create the booking
                    const res = await api.book(provider.provider_id, provider.available_slot, currentUser.phone, provider.quote_pkr);
                    
                    const newReq = userStore.addRequest({
                      id: res.booking_id,
                      providerId: provider.provider_id,
                      providerName: provider.name,
                      customerName: currentUser.name,
                      customerPhone: currentUser.phone,
                      service: service || 'AC Repair',
                      location: currentUser.location || location || 'G-13, Islamabad',
                      quote: provider.quote_pkr.toString()
                    });
                    
                    router.push({
                      pathname: '/status',
                      params: { bookingId: newReq.id }
                    });
                  } catch (err: any) {
                    console.error("Booking failed:", err);
                    alert("Failed to book service: " + (err.message || "Network error"));
                  }
                }}
              >
                <Text style={[styles.selectButtonText, { color: colors.dark.bgBase }]}>Select →</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  loadingText: {
    ...typography.body,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.safeMargin,
  },
  backButton: { padding: spacing.xs },
  headerTitles: { alignItems: 'center' },
  headerTitle: { ...typography.subtitle },
  headerSubtitle: { ...typography.micro },
  scrollContent: {
    padding: spacing.safeMargin,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  filterLabel: {
    ...typography.small,
    marginRight: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    marginRight: spacing.sm,
  },
  filterChipText: {
    ...typography.micro,
  },
  providerCard: {
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  bestMatchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    marginBottom: spacing.sm,
  },
  bestMatchText: {
    ...typography.micro,
    textTransform: 'uppercase',
  },
  providerName: {
    ...typography.title,
    marginBottom: spacing.xs,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  metaText: {
    ...typography.small,
  },
  ratingText: {
    ...typography.small,
    fontFamily: 'PlusJakartaSans_500Medium',
    marginLeft: spacing.xs,
  },
  reviewsText: {
    ...typography.small,
    marginLeft: spacing.xs,
  },
  availabilityText: {
    ...typography.small,
    marginLeft: spacing.xs,
  },
  quoteText: {
    ...typography.body,
    fontFamily: 'Sora_600SemiBold',
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  selectButton: {
    height: 44,
    borderRadius: radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectButtonText: {
    ...typography.subtitle,
  },
});
