import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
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

  const [tick, setTick] = React.useState(0);
  React.useEffect(() => {
    return userStore.subscribe(() => setTick(t => t + 1));
  }, []);

  const user = userStore.getUser();
  const requests = user
    ? user.role === 'user'
      ? userStore.getRequests().filter(r => r.customerName === user.name)
      : userStore.getRequests().filter(r => r.providerId === `prov-${user.cnic}`)
    : [];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bgBase }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
          {user?.role === 'user' ? 'My Bookings' : 'Job History'}
        </Text>
      </View>
      
      <View style={styles.container}>
        {requests.length === 0 ? (
          <View style={styles.emptyStateContainer}>
            <View style={[styles.iconCircle, { backgroundColor: theme.bgElevated }]}>
              <CalendarBlank size={48} color={theme.accentPrimary} weight="light" />
            </View>
            <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>No bookings yet</Text>
            <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
              {user?.role === 'user' 
                ? 'When you book a service, it will appear here.' 
                : 'No service requests or jobs recorded yet.'}
            </Text>
            
            <TouchableOpacity 
              style={[styles.primaryButton, { backgroundColor: theme.accentPrimary }]}
              onPress={() => {
                if (user) {
                  router.replace(`/dashboard/${user.role}`);
                } else {
                  router.replace('/auth/login');
                }
              }}
            >
              <Text style={[styles.primaryButtonText, { color: colors.dark.bgBase }]}>
                {user?.role === 'user' ? 'Find a Service' : 'Go to Portal'}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <ScrollView style={{ width: '100%' }} contentContainerStyle={{ paddingHorizontal: spacing.safeMargin, paddingBottom: spacing.xl }}>
            {requests.map((req) => (
              <TouchableOpacity
                key={req.id}
                style={[styles.bookingCard, { backgroundColor: theme.bgSurface, borderColor: theme.border }]}
                onPress={() => router.push({ pathname: '/status', params: { bookingId: req.id } })}
              >
                <View style={styles.cardHeader}>
                  <Text style={[styles.bookingId, { color: theme.textSecondary }]}>{req.id}</Text>
                  <View style={[
                    styles.statusBadge, 
                    { 
                      backgroundColor: req.status === 'completed' 
                        ? theme.accentPrimary + '20' 
                        : req.status === 'accepted' 
                        ? theme.accentWarm + '20' 
                        : theme.border 
                    }
                  ]}>
                    <Text style={[
                      styles.statusText, 
                      { 
                        color: req.status === 'completed' 
                          ? theme.accentPrimary 
                          : req.status === 'accepted' 
                          ? theme.accentWarm 
                          : theme.textSecondary 
                      }
                    ]}>
                      {req.status.toUpperCase()}
                    </Text>
                  </View>
                </View>

                <Text style={[styles.serviceTitle, { color: theme.textPrimary }]}>{req.service}</Text>
                
                <Text style={[styles.detailsText, { color: theme.textSecondary }]}>
                  {user?.role === 'user' ? `Provider: ${req.providerName}` : `Client: ${req.customerName}`}
                </Text>
                <Text style={[styles.detailsText, { color: theme.textSecondary }]}>
                  📍 {req.location}
                </Text>
                
                <View style={styles.cardFooter}>
                  <Text style={[styles.dateText, { color: theme.textDisabled }]}>
                    {new Date(req.createdAt).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </Text>
                  <Text style={[styles.priceText, { color: theme.accentPrimary }]}>Rs. {req.quote}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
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
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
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
  bookingCard: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    marginBottom: spacing.md,
    width: '100%',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  bookingId: {
    ...typography.micro,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    ...typography.micro,
    fontWeight: 'bold',
  },
  serviceTitle: {
    ...typography.body,
    fontWeight: 'bold',
    marginBottom: spacing.xs,
  },
  detailsText: {
    ...typography.small,
    marginBottom: 2,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.xs,
    borderTopWidth: 0.5,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  dateText: {
    ...typography.micro,
  },
  priceText: {
    ...typography.body,
    fontWeight: 'bold',
  },
});
