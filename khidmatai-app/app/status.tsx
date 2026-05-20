import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { colors, typography, spacing, radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ArrowLeft, MapPin, Phone, CaretDown, Check, Warning, Wrench } from 'phosphor-react-native';
import LiveMap from '@/components/LiveMap';
import { api } from '@/services/api';
import AgentReasoningBanner from '@/components/AgentReasoningBanner';

import { userStore } from '@/services/store';

const mapDarkStyle = [
  {
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#151821"
      }
    ]
  },
  {
    "elementType": "labels.text.fill",
    "stylers": [
      {
        "color": "#8a90a4"
      }
    ]
  },
  {
    "elementType": "labels.text.stroke",
    "stylers": [
      {
        "color": "#0d0f14"
      }
    ]
  },
  {
    "featureType": "administrative",
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#252a3b"
      }
    ]
  },
  {
    "featureType": "road",
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#1e2233"
      }
    ]
  },
  {
    "featureType": "road",
    "elementType": "geometry.stroke",
    "stylers": [
      {
        "color": "#252a3b"
      }
    ]
  },
  {
    "featureType": "water",
    "elementType": "geometry",
    "stylers": [
      {
        "color": "#0d0f14"
      }
    ]
  }
];

export default function StatusScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? colors.dark : colors.light;
  const { bookingId } = useLocalSearchParams<{ bookingId: string }>();

  const [activeRequest, setActiveRequest] = useState<any>(null);

  useEffect(() => {
    const currentUser = userStore.getUser();
    let pollInterval: any;

    const fetchStatus = async (id: string) => {
      try {
        const res = await api.getStatus(id);
        if (res && res.status) {
          setActiveRequest((prev: any) => ({
            ...prev,
            id: res.booking_id,
            status: res.status,
            updates: res.updates,
            provider_eta_min: res.provider_eta_min,
            providerName: res.provider_name || prev?.providerName || "Ali AC Services",
            service: res.service || prev?.service || "AC Repair",
            location: res.location || prev?.location || "G-13, Islamabad",
            quote: res.quote_pkr ? res.quote_pkr.toLocaleString() : prev?.quote || "1,800",
          }));
        }
      } catch (err: any) {
        if (err.message && (err.message.includes('404') || err.message.includes('not found'))) {
          console.warn("Booking not found (404). Stopping polling.");
          if (pollInterval) clearInterval(pollInterval);
          userStore.updateRequestStatus(id, 'completed');
          router.replace('/');
        } else {
          console.error("Error polling booking status:", err);
        }
      }
    };

    const updateRequest = () => {
      let currentId = bookingId;
      if (!currentId && currentUser) {
        const activeReq = userStore.getActiveRequestForCustomer(currentUser.name);
        if (activeReq) {
          currentId = activeReq.id;
        }
      }

      if (currentId) {
        const localReq = userStore.getRequests().find(r => r.id === currentId);
        if (localReq) {
          setActiveRequest(localReq);
        } else {
          setActiveRequest({
            id: currentId,
            providerName: "Loading Provider...",
            service: "Service Request",
            location: "G-13, Islamabad",
            quote: "...",
            status: "pending",
            provider_eta_min: 15
          });
        }
        
        fetchStatus(currentId);
        if (pollInterval) clearInterval(pollInterval);
        pollInterval = setInterval(() => {
          fetchStatus(currentId);
        }, 3000);
      } else {
        setActiveRequest({
          id: "NO-ACTIVE-BOOKING",
          providerName: "No Active Provider",
          service: "No Active Booking",
          location: "Islamabad",
          quote: "0",
          status: "completed",
          provider_eta_min: 0,
          updates: ["No active booking found"]
        });
      }
    };

    updateRequest();
    const unsubscribe = userStore.subscribe(updateRequest);
    return () => {
      unsubscribe();
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [bookingId]);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bgBase }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={theme.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Service Status</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        <AgentReasoningBanner 
          agentName="Fixify Dispatcher"
          reasoning={
            activeRequest?.status === 'pending'
              ? `Orchestrating dispatch. Request is sent to ${activeRequest?.providerName}. Awaiting provider accept/decline action.`
              : activeRequest?.status === 'declined'
              ? `Re-routing alert. ${activeRequest?.providerName} declined the service. Recommending backup technician options.`
              : `Simulating provider movement. ${activeRequest?.providerName} is 2.1km away. Verification check: OK.`
          }
        />

        {/* Progress Stepper */}
        {activeRequest?.status === 'declined' ? (
          <View style={[styles.stepperContainer, { backgroundColor: 'rgba(255, 107, 107, 0.1)', borderColor: theme.accentDanger, borderWidth: 1 }]}>
            <Warning size={24} color={theme.accentDanger} style={{ marginRight: spacing.sm }} />
            <View style={{ flex: 1 }}>
              <Text style={[{ ...typography.subtitle, color: theme.textPrimary, fontWeight: 'bold' }]}>Request Declined</Text>
              <Text style={[{ ...typography.small, color: theme.textSecondary }]}>
                {activeRequest?.providerName} is busy right now. Please go back to select another service provider.
              </Text>
            </View>
          </View>
        ) : (
          <View style={[styles.stepperContainer, { backgroundColor: theme.bgSurface }]}>
            {/* Step 1: Requested */}
            <View style={styles.step}>
              <View style={[styles.stepCircle, { backgroundColor: theme.accentPrimary }]}>
                <Check size={12} color={colors.dark.bgBase} weight="bold" />
              </View>
              <Text style={[styles.stepText, { color: theme.textPrimary }]}>Requested</Text>
            </View>
            <View style={[styles.stepLine, { backgroundColor: activeRequest?.status !== 'pending' ? theme.accentPrimary : theme.border }]} />
            
            {/* Step 2: Accepted / En Route */}
            <View style={styles.step}>
              {activeRequest?.status === 'pending' ? (
                <View style={[styles.stepCircleActive, { borderColor: theme.accentWarm }]}>
                  <View style={[styles.stepDot, { backgroundColor: theme.accentWarm }]} />
                </View>
              ) : (
                <View style={[styles.stepCircle, { backgroundColor: theme.accentPrimary }]}>
                  <Check size={12} color={colors.dark.bgBase} weight="bold" />
                </View>
              )}
              <Text style={[styles.stepText, { color: activeRequest?.status === 'pending' ? theme.accentWarm : theme.textPrimary }]}>
                {activeRequest?.status === 'pending' ? 'Pending' : 'En Route'}
              </Text>
            </View>
            <View style={[styles.stepLine, { backgroundColor: activeRequest?.status === 'accepted' || activeRequest?.status === 'completed' ? theme.accentPrimary : theme.border }]} />

            {/* Step 3: In Progress */}
            <View style={styles.step}>
              {activeRequest?.status === 'accepted' ? (
                <View style={[styles.stepCircleActive, { borderColor: theme.accentPrimary }]}>
                  <View style={[styles.stepDot, { backgroundColor: theme.accentPrimary }]} />
                </View>
              ) : activeRequest?.status === 'completed' ? (
                <View style={[styles.stepCircle, { backgroundColor: theme.accentPrimary }]}>
                  <Check size={12} color={colors.dark.bgBase} weight="bold" />
                </View>
              ) : (
                <View style={[styles.stepCircleInactive, { borderColor: theme.border }]} />
              )}
              <Text style={[styles.stepTextActive, { color: (activeRequest?.status === 'accepted' || activeRequest?.status === 'completed') ? theme.accentPrimary : theme.textDisabled }]}>In Progress</Text>
            </View>
            <View style={[styles.stepLine, { backgroundColor: activeRequest?.status === 'completed' ? theme.accentPrimary : theme.border }]} />

            {/* Step 4: Completed */}
            <View style={styles.step}>
              {activeRequest?.status === 'completed' ? (
                <View style={[styles.stepCircle, { backgroundColor: theme.accentPrimary }]}>
                  <Check size={12} color={colors.dark.bgBase} weight="bold" />
                </View>
              ) : (
                <View style={[styles.stepCircleInactive, { borderColor: theme.border }]} />
              )}
              <Text style={[
                activeRequest?.status === 'completed' ? styles.stepTextActive : styles.stepText,
                { color: activeRequest?.status === 'completed' ? theme.accentPrimary : theme.textDisabled }
              ]}>Done</Text>
            </View>
          </View>
        )}

        {/* Real Live Map */}
        {activeRequest?.status !== 'declined' ? (
          <View style={[styles.mapContainer, { borderColor: theme.border }]}>
            <LiveMap
              customerLocation={{ latitude: 33.6403, longitude: 72.9730 }}
              customerDescription={activeRequest?.location || "G-13, Islamabad"}
              providerLocation={{ latitude: 33.6435, longitude: 72.9785 }}
              providerName={activeRequest?.providerName || "Provider"}
              providerStatus={activeRequest?.status}
            />
          </View>
        ) : (
          <View style={[styles.mapPlaceholder, { overflow: 'hidden', backgroundColor: theme.bgElevated }]}>
            <MapPin size={32} color={theme.accentDanger} weight="fill" />
            <Text style={{ color: theme.textSecondary, marginTop: 8 }}>
              Request declined. Map unavailable.
            </Text>
          </View>
        )}

        {/* Provider Details */}
        <View style={[styles.providerCard, { backgroundColor: theme.bgSurface }]}>
          <Text style={[styles.providerName, { color: theme.textPrimary }]}>{activeRequest?.providerName}</Text>
          <View style={styles.providerMeta}>
            <MapPin size={16} color={theme.accentWarm} />
            <Text style={[styles.providerMetaText, { color: theme.textSecondary }]}>
              {activeRequest?.status === 'pending' 
                ? 'Pending acceptance...' 
                : activeRequest?.status === 'declined' 
                ? 'Unavailable'
                : activeRequest?.status === 'completed'
                ? 'Service finished ✓'
                : activeRequest?.status === 'accepted'
                ? 'Working on site'
                : `${activeRequest?.provider_eta_min ?? 12} min away (simulated)`}
            </Text>
          </View>
          {activeRequest?.status === 'accepted' && (
            <TouchableOpacity style={[styles.contactButton, { borderColor: theme.border }]}>
              <Phone size={20} color={theme.textPrimary} />
              <Text style={[styles.contactButtonText, { color: theme.textPrimary }]}>Contact Provider</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Agent Updates Log */}
        <View style={[styles.logContainer, { backgroundColor: theme.bgSurface }]}>
          <View style={styles.logHeader}>
            <Text style={[styles.logTitle, { color: theme.textPrimary }]}>Agent Updates Log</Text>
            <CaretDown size={20} color={theme.textSecondary} />
          </View>
          <View style={styles.logList}>
            {activeRequest?.updates && activeRequest.updates.length > 0 ? (
              activeRequest.updates.map((update: string, index: number) => (
                <Text 
                  key={index} 
                  style={[
                    styles.logItem, 
                    { 
                      color: index === activeRequest.updates.length - 1 
                        ? (activeRequest.status === 'declined' ? theme.accentDanger : theme.accentPrimary) 
                        : theme.textSecondary 
                    }
                  ]}
                >
                  {update}
                </Text>
              ))
            ) : (
              <>
                <Text style={[styles.logItem, { color: theme.textSecondary }]}>
                  [SYSTEM] Booking created under receipt {activeRequest?.id}
                </Text>
                <Text style={[styles.logItem, { color: theme.textSecondary }]}>
                  [AGENT] Match score evaluated: 99%. Category check: {activeRequest?.service}
                </Text>
                <Text style={[styles.logItem, { color: activeRequest?.status === 'pending' ? theme.accentWarm : theme.textSecondary }]}>
                  [AGENT] Request dispatched to {activeRequest?.providerName}. Awaiting status response...
                </Text>
              </>
            )}
          </View>
        </View>

        {(activeRequest?.status === 'accepted' || activeRequest?.status === 'completed') && (
          <TouchableOpacity 
            style={[styles.feedbackButton, { backgroundColor: theme.bgElevated, marginTop: spacing.xl }]}
            onPress={() => router.push({ pathname: '/feedback', params: { bookingId: activeRequest.id } })}
          >
            <Text style={[styles.feedbackButtonText, { color: theme.textPrimary }]}>
              {activeRequest?.status === 'completed' 
                ? 'Rate Service & Submit Feedback' 
                : 'Service Finished? Rate now'}
            </Text>
          </TouchableOpacity>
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
  },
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
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
  },
  step: { alignItems: 'center', flex: 1 },
  stepCircle: {
    width: 20, height: 20, borderRadius: 10,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: spacing.xs,
  },
  stepCircleActive: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 2, justifyContent: 'center', alignItems: 'center',
    marginBottom: spacing.xs,
  },
  stepDot: { width: 8, height: 8, borderRadius: 4 },
  stepCircleInactive: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 2, marginBottom: spacing.xs,
  },
  stepLine: { height: 2, width: 24, alignSelf: 'flex-start', marginTop: 10 },
  stepText: { ...typography.micro },
  stepTextActive: { ...typography.micro, fontFamily: 'PlusJakartaSans_500Medium' },
  mapPlaceholder: {
    height: 200,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  mapContainer: {
    height: 200,
    borderRadius: radius.md,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: spacing.lg,
  },
  customerMarker: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  mapPin: { marginBottom: spacing.sm },
  mapText: { ...typography.small },
  providerCard: {
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
  },
  providerName: { ...typography.title, marginBottom: spacing.xs },
  providerMeta: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  providerMetaText: { ...typography.small, marginLeft: spacing.xs },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.sm,
  },
  contactButtonText: { ...typography.subtitle, marginLeft: spacing.xs },
  logContainer: {
    padding: spacing.md,
    borderRadius: radius.md,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  logTitle: { ...typography.subtitle },
  logList: { paddingLeft: spacing.sm, borderLeftWidth: 1, borderLeftColor: colors.dark.border },
  logItem: { ...typography.small, marginBottom: spacing.sm },
  feedbackButton: {
    height: 52,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  feedbackButtonText: {
    ...typography.subtitle,
  },
  providerMarker: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
});
