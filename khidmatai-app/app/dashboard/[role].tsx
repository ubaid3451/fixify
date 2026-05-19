import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, Image, Alert, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { colors, typography, spacing, radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { 
  Wrench, Drop, Snowflake, Car, User, 
  ListChecks, ChartLineUp, MapPin, Phone, 
  Calendar, SignOut, Bell, Star, Wallet, Gear, Sun, Moon
} from 'phosphor-react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { userStore, UserState } from '@/services/store';

export default function DynamicDashboard() {
  const router = useRouter();
  const { role: paramRole } = useLocalSearchParams<{ role: string }>();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? colors.dark : colors.light;

  const [isOnline, setIsOnline] = useState(true);
  const [updateTick, setUpdateTick] = useState(0);

  useEffect(() => {
    const unsubscribe = userStore.subscribe(() => {
      setUpdateTick(tick => tick + 1);
    });
    return unsubscribe;
  }, []);

  // Retrieve user data from userStore
  const user: UserState = userStore.getUser() || {
    name: 'Guest User',
    email: 'guest@Fixify.com',
    cnic: '00000-0000000-0',
    phone: '0300-0000000',
    role: 'user',
    location: 'G-13, Islamabad'
  };

  const role = paramRole || user.role || 'user';

  // Retrieve service requests for this user/provider
  const customerRequests = userStore.getRequests().filter(r => r.customerName === user.name);
  const providerRequests = userStore.getRequests().filter(r => r.providerId === `prov-${user.cnic}`);
  
  const completedJobsCount = providerRequests.filter(r => r.status === 'completed').length;
  const activeJobsCount = providerRequests.filter(r => r.status === 'accepted' || r.status === 'pending').length;
  const totalEarnings = providerRequests
    .filter(r => r.status === 'completed')
    .reduce((sum, r) => sum + parseFloat(r.quote || '0'), 0);

  const customerActive = customerRequests.filter(r => r.status !== 'completed' && r.status !== 'declined').length;
  const customerCompleted = customerRequests.filter(r => r.status === 'completed').length;
  const customerSpent = customerRequests
    .filter(r => r.status === 'completed')
    .reduce((sum, r) => sum + parseFloat(r.quote || '0'), 0);

  const dynamicStats = role === 'user' ? [
    { label: 'Active', value: customerActive.toString(), icon: ListChecks },
    { label: 'Completed', value: customerCompleted.toString(), icon: Star },
    { label: 'Spending (PKR)', value: customerSpent.toLocaleString(), icon: Wallet },
  ] : [
    { label: 'Jobs Done', value: completedJobsCount.toString(), icon: ListChecks },
    { label: 'Rating', value: '5.0', icon: Star },
    { label: 'Earning (PKR)', value: totalEarnings.toLocaleString(), icon: Wallet },
  ];

  // Configuration for different roles
  const dashboardConfig: Record<string, any> = {
    user: {
      title: 'Customer Dashboard',
      name: user.name,
      icon: User,
      color: theme.accentPrimary,
      stats: [
        { label: 'Active', value: '0', icon: ListChecks },
        { label: 'Completed', value: '0', icon: Star },
        { label: 'Spending', value: '0', icon: Wallet },
      ],
      actions: [
        { name: 'Request Electrician', route: '/(tabs)', icon: Wrench },
        { name: 'Request Plumber', route: '/(tabs)', icon: Drop },
        { name: 'AC Repair Help', route: '/(tabs)', icon: Snowflake },
        { name: 'Mechanic Emergency', route: '/(tabs)', icon: Car },
      ]
    },
    electrician: {
      title: 'Electrician Portal',
      name: user.name,
      icon: Wrench,
      color: theme.accentWarm,
      stats: [
        { label: 'Jobs Done', value: '0', icon: ListChecks },
        { label: 'Rating', value: '5.0', icon: Star },
        { label: 'Earning', value: '0', icon: Wallet },
      ],
      actions: [
        { name: 'Active Jobs', route: '/(tabs)/bookings', icon: ListChecks },
        { name: 'Earning History', route: '/(tabs)/settings', icon: ChartLineUp },
        { name: 'Profile Settings', route: '/(tabs)/settings', icon: User },
      ]
    },
    plumber: {
      title: 'Plumber Portal',
      name: user.name,
      icon: Drop,
      color: theme.accentSubtle,
      stats: [
        { label: 'Jobs Done', value: '0', icon: ListChecks },
        { label: 'Rating', value: '5.0', icon: Star },
        { label: 'Earning', value: '0', icon: Wallet },
      ],
      actions: [
        { name: 'Active Jobs', route: '/(tabs)/bookings', icon: ListChecks },
        { name: 'History', route: '/(tabs)/settings', icon: ChartLineUp },
      ]
    },
    mechanic: {
      title: 'Mechanic Portal',
      name: user.name,
      icon: Car,
      color: '#FF6B6B',
      stats: [
        { label: 'Jobs Done', value: '0', icon: ListChecks },
        { label: 'Rating', value: '5.0', icon: Star },
        { label: 'Earning', value: '0', icon: Wallet },
      ],
      actions: [
        { name: 'Active Jobs', route: '/(tabs)/bookings', icon: ListChecks },
        { name: 'History', route: '/(tabs)/settings', icon: ChartLineUp },
      ]
    },
    ac_repair: {
      title: 'AC Tech Portal',
      name: user.name,
      icon: Snowflake,
      color: '#4CC9F0',
      stats: [
        { label: 'Jobs Done', value: '0', icon: ListChecks },
        { label: 'Rating', value: '5.0', icon: Star },
        { label: 'Earning', value: '0', icon: Wallet },
      ],
      actions: [
        { name: 'Active Jobs', route: '/(tabs)/bookings', icon: ListChecks },
        { name: 'History', route: '/(tabs)/settings', icon: ChartLineUp },
      ]
    }
  };

  const config = dashboardConfig[role || 'user'] || dashboardConfig.user;
  const RoleIcon = config.icon;

  const [activeLocation, setActiveLocation] = useState(user.location || 'G-13, Islamabad');
  const [showNotifications, setShowNotifications] = useState(false);

  const handleUpdateLocation = () => {
    userStore.setUser({ ...user, location: activeLocation });
    Alert.alert("Success", "Your active location has been updated!");
  };

  const [pendingRequest, setPendingRequest] = useState<any>(null);
  const [activeRequest, setActiveRequest] = useState<any>(null);

  useEffect(() => {
    if (role === 'user') return;
    const checkRequests = () => {
      const req = userStore.getPendingRequestForProvider(user.cnic);
      setPendingRequest(req || null);

      // Check for accepted request to show Mark as Completed banner
      const acceptedReq = userStore.getRequests().find(
        r => r.providerId === `prov-${user.cnic}` && r.status === 'accepted'
      );
      setActiveRequest(acceptedReq || null);
    };

    checkRequests();
    const unsubscribe = userStore.subscribe(checkRequests);
    return unsubscribe;
  }, [role, user.cnic]);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bgBase }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Incoming Job Request Banner */}
        {pendingRequest && (
          <Animated.View 
            entering={FadeInUp.duration(500)}
            style={[styles.incomingRequestCard, { backgroundColor: theme.bgSurface, borderColor: theme.accentWarm }]}
          >
            <View style={styles.incomingHeader}>
              <View style={[styles.pulseDot, { backgroundColor: theme.accentWarm }]} />
              <Text style={[styles.incomingTitle, { color: theme.accentWarm, fontWeight: 'bold' }]}>
                🚨 INCOMING JOB REQUEST!
              </Text>
            </View>
            
            <View style={styles.incomingBody}>
              <Text style={[styles.incomingText, { color: theme.textPrimary }]}>
                Customer: <Text style={{ fontWeight: 'bold' }}>{pendingRequest.customerName}</Text>
              </Text>
              <Text style={[styles.incomingText, { color: theme.textPrimary }]}>
                Phone: <Text style={{ fontWeight: 'bold' }}>{pendingRequest.customerPhone}</Text>
              </Text>
              <Text style={[styles.incomingText, { color: theme.textPrimary }]}>
                Service Category: <Text style={{ fontWeight: 'bold' }}>{pendingRequest.service}</Text>
              </Text>
              <Text style={[styles.incomingText, { color: theme.textPrimary }]}>
                Location: <Text style={{ fontWeight: 'bold' }}>{pendingRequest.location}</Text>
              </Text>
              <Text style={[styles.incomingText, { color: theme.accentPrimary, fontWeight: 'bold', fontSize: 18, marginTop: 4 }]}>
                Offered Quote: PKR {pendingRequest.quote}
              </Text>
            </View>

            <View style={styles.incomingActions}>
              <TouchableOpacity 
                style={[styles.acceptButton, { backgroundColor: theme.accentPrimary }]}
                onPress={() => {
                  userStore.updateRequestStatus(pendingRequest.id, 'accepted');
                  Alert.alert("Success", "You have accepted the job! Customer is notified.");
                }}
              >
                <Text style={[styles.buttonText, { color: colors.dark.bgBase, fontWeight: 'bold' }]}>Accept Job ✓</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.declineButton, { backgroundColor: theme.bgElevated, borderColor: theme.accentDanger, borderWidth: 1 }]}
                onPress={() => {
                  userStore.updateRequestStatus(pendingRequest.id, 'declined');
                  Alert.alert("Declined", "You have declined this job request.");
                }}
              >
                <Text style={[styles.buttonText, { color: theme.accentDanger, fontWeight: '500' }]}>Decline</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        )}

        {/* Active Job Progress Banner */}
        {activeRequest && (
          <Animated.View 
            entering={FadeInUp.duration(500)}
            style={[styles.incomingRequestCard, { backgroundColor: theme.bgSurface, borderColor: theme.accentPrimary, borderLeftWidth: 5, borderLeftColor: theme.accentPrimary }]}
          >
            <View style={styles.incomingHeader}>
              <View style={[styles.pulseDot, { backgroundColor: theme.accentPrimary }]} />
              <Text style={[styles.incomingTitle, { color: theme.accentPrimary, fontWeight: 'bold' }]}>
                💼 ACTIVE JOB IN PROGRESS
              </Text>
            </View>
            
            <View style={styles.incomingBody}>
              <Text style={[styles.incomingText, { color: theme.textPrimary }]}>
                Customer: <Text style={{ fontWeight: 'bold' }}>{activeRequest.customerName}</Text>
              </Text>
              <Text style={[styles.incomingText, { color: theme.textPrimary }]}>
                Phone: <Text style={{ fontWeight: 'bold' }}>{activeRequest.customerPhone}</Text>
              </Text>
              <Text style={[styles.incomingText, { color: theme.textPrimary }]}>
                Service Category: <Text style={{ fontWeight: 'bold' }}>{activeRequest.service}</Text>
              </Text>
              <Text style={[styles.incomingText, { color: theme.textPrimary }]}>
                Location: <Text style={{ fontWeight: 'bold' }}>{activeRequest.location}</Text>
              </Text>
              <Text style={[styles.incomingText, { color: theme.accentPrimary, fontWeight: 'bold', fontSize: 18, marginTop: 4 }]}>
                Quote: PKR {activeRequest.quote}
              </Text>
            </View>

            <View style={styles.incomingActions}>
              <TouchableOpacity 
                style={[styles.acceptButton, { backgroundColor: theme.accentPrimary, width: '100%' }]}
                onPress={() => {
                  userStore.updateRequestStatus(activeRequest.id, 'completed');
                  Alert.alert("Job Completed!", "Congratulations on completing the service job!");
                }}
              >
                <Text style={[styles.buttonText, { color: colors.dark.bgBase, fontWeight: 'bold' }]}>Mark as Completed ✓</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        )}

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.welcomeText, { color: theme.textSecondary }]}>Assalam-o-Alaikum,</Text>
            <Text style={[styles.nameText, { color: theme.textPrimary }]}>{config.name}</Text>
            <Text style={{ ...typography.micro, color: theme.textSecondary, marginTop: 4 }}>
              CNIC: {user.cnic} | Phone: {user.phone}
            </Text>
          </View>
          <View style={styles.headerIcons}>
            <TouchableOpacity 
              style={[styles.iconButton, { backgroundColor: theme.bgElevated }]}
              onPress={() => {
                const next = colorScheme === 'dark' ? 'light' : 'dark';
                userStore.setThemePreference(next);
              }}
            >
              {colorScheme === 'dark' ? (
                <Sun size={24} color={theme.textPrimary} />
              ) : (
                <Moon size={24} color={theme.textPrimary} />
              )}
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.iconButton, { backgroundColor: theme.bgElevated }]}
              onPress={() => setShowNotifications(true)}
            >
              <Bell size={24} color={theme.textPrimary} />
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.iconButton, { backgroundColor: theme.bgElevated }]}
              onPress={() => router.push('/settings')}
            >
              <Gear size={24} color={theme.textPrimary} />
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.iconButton, { backgroundColor: theme.bgElevated }]}
              onPress={() => {
                userStore.setUser(null);
                router.replace('/auth/login');
              }}
            >
              <SignOut size={24} color={theme.accentDanger} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Active Location Setting */}
        <View style={[styles.locationCard, { backgroundColor: theme.bgSurface, borderColor: theme.border }]}>
          <Text style={[styles.locationCardTitle, { color: theme.textSecondary }]}>📍 MY ACTIVE LOCATION</Text>
          <View style={styles.locationInputRow}>
            <TextInput
              style={[styles.locationTextInput, { color: theme.textPrimary, borderColor: theme.border }]}
              value={activeLocation}
              onChangeText={setActiveLocation}
              placeholder="Enter your current location..."
              placeholderTextColor={theme.textDisabled}
            />
            <TouchableOpacity 
              style={[styles.locationButton, { backgroundColor: theme.accentPrimary }]}
              onPress={handleUpdateLocation}
            >
              <Text style={[styles.locationButtonText, { color: colors.dark.bgBase }]}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Role Specific Status Card */}
        {role !== 'user' && (
          <Animated.View 
            entering={FadeInUp.delay(200)}
            style={[styles.statusCard, { backgroundColor: theme.bgSurface, borderColor: isOnline ? theme.accentPrimary : theme.border }]}
          >
            <View>
              <Text style={[styles.statusTitle, { color: theme.textPrimary }]}>
                {isOnline ? 'You are Online' : 'You are Offline'}
              </Text>
              <Text style={[styles.statusSub, { color: theme.textSecondary }]}>
                {isOnline ? 'Ready to receive jobs' : 'Go online to get requests'}
              </Text>
            </View>
            <Switch 
              value={isOnline} 
              onValueChange={setIsOnline} 
              trackColor={{ false: theme.border, true: theme.accentPrimary }}
              thumbColor="#fff"
            />
          </Animated.View>
        )}

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {dynamicStats.map((stat: any, idx: number) => {
            const StatIcon = stat.icon;
            return (
              <Animated.View 
                key={idx} 
                entering={FadeInUp.delay(300 + idx * 100)}
                style={[styles.statItem, { backgroundColor: theme.bgSurface }]}
              >
                <StatIcon size={20} color={config.color} weight="duotone" />
                <Text style={[styles.statValue, { color: theme.textPrimary }]}>{stat.value}</Text>
                <Text style={[styles.statLabel, { color: theme.textSecondary }]}>{stat.label}</Text>
              </Animated.View>
            );
          })}
        </View>

        {/* Quick Actions */}
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Quick Actions</Text>
        <View style={styles.actionGrid}>
          {config.actions.map((action: any, idx: number) => {
            const ActionIcon = action.icon;
            return (
              <TouchableOpacity 
                key={idx} 
                style={[styles.actionCard, { backgroundColor: theme.bgSurface, borderColor: theme.border }]}
                onPress={() => router.push(action.route)}
              >
                <View style={[styles.actionIconContainer, { backgroundColor: config.color + '20' }]}>
                  <ActionIcon size={28} color={config.color} weight="fill" />
                </View>
                <Text style={[styles.actionText, { color: theme.textPrimary }]}>{action.name}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Recent Activity */}
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Recent Activity</Text>
        {role === 'user' ? (
          customerRequests.length === 0 ? (
            <View style={[styles.activityCard, { backgroundColor: theme.bgSurface, padding: spacing.lg, justifyContent: 'center' }]}>
              <Text style={[{ ...typography.body, color: theme.textSecondary, textAlign: 'center' }]}>
                No recent activity found.
              </Text>
            </View>
          ) : (
            customerRequests.map((req, idx) => (
              <TouchableOpacity 
                key={req.id} 
                style={[styles.activityCard, { backgroundColor: theme.bgSurface, padding: spacing.md, marginBottom: spacing.sm, flexDirection: 'row', alignItems: 'center', borderRadius: radius.md }]}
                onPress={() => router.push({ pathname: '/status', params: { bookingId: req.id } })}
              >
                <View style={[styles.activityIcon, { backgroundColor: theme.accentPrimary + '15', width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginRight: spacing.md }]}>
                  <ListChecks size={22} color={theme.accentPrimary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.activityTitle, { color: theme.textPrimary, ...typography.subtitle }]}>{req.service}</Text>
                  <Text style={[styles.activityMeta, { color: theme.textSecondary, ...typography.small }]}>
                    {req.providerName} · {req.status.toUpperCase()}
                  </Text>
                </View>
                <Text style={[styles.activityPrice, { color: theme.textPrimary, ...typography.body, fontWeight: 'bold' }]}>
                  Rs {req.quote}
                </Text>
              </TouchableOpacity>
            ))
          )
        ) : (
          providerRequests.length === 0 ? (
            <View style={[styles.activityCard, { backgroundColor: theme.bgSurface, padding: spacing.lg, justifyContent: 'center' }]}>
              <Text style={[{ ...typography.body, color: theme.textSecondary, textAlign: 'center' }]}>
                No jobs received yet. Active offers will appear here.
              </Text>
            </View>
          ) : (
            providerRequests.map((req, idx) => (
              <TouchableOpacity 
                key={req.id} 
                style={[styles.activityCard, { backgroundColor: theme.bgSurface, padding: spacing.md, marginBottom: spacing.sm, flexDirection: 'row', alignItems: 'center', borderRadius: radius.md }]}
                onPress={() => router.push({ pathname: '/status', params: { bookingId: req.id } })}
              >
                <View style={[styles.activityIcon, { backgroundColor: config.color + '15', width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginRight: spacing.md }]}>
                  <ListChecks size={22} color={config.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.activityTitle, { color: theme.textPrimary, ...typography.subtitle }]}>{req.service}</Text>
                  <Text style={[styles.activityMeta, { color: theme.textSecondary, ...typography.small }]}>
                    Client: {req.customerName} · {req.status.toUpperCase()}
                  </Text>
                </View>
                <Text style={[styles.activityPrice, { color: theme.textPrimary, ...typography.body, fontWeight: 'bold' }]}>
                  Rs {req.quote}
                </Text>
              </TouchableOpacity>
            ))
          )
        )}

      </ScrollView>

      {/* Dynamic Notifications Overlay */}
      {showNotifications && (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 999 }]}>
          <Animated.View 
            entering={FadeInUp.duration(300)}
            style={[styles.notificationPanel, { backgroundColor: theme.bgSurface, borderColor: theme.border }]}
          >
            <View style={styles.notificationHeader}>
              <Text style={[styles.notificationTitle, { color: theme.textPrimary }]}>Notifications</Text>
              <TouchableOpacity onPress={() => setShowNotifications(false)}>
                <Text style={{ color: theme.accentDanger, fontWeight: 'bold' }}>Close</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.notificationList}>
              {/* Item 1 */}
              <View style={[styles.notificationItem, { borderBottomColor: theme.border }]}>
                <Text style={[styles.notificationItemText, { color: theme.textPrimary }]}>
                  🔔 Welcome to Fixify! Any service, right now.
                </Text>
                <Text style={[styles.notificationItemTime, { color: theme.textSecondary }]}>Just now</Text>
              </View>

              {/* Item 2: Dynamic matching alerts */}
              {role === 'user' ? (
                userStore.getRequests().filter(r => r.customerName === user.name).map((req, idx) => (
                  <View key={idx} style={[styles.notificationItem, { borderBottomColor: theme.border }]}>
                    <Text style={[styles.notificationItemText, { color: theme.textPrimary }]}>
                      📌 Request for {req.service} is {req.status.toUpperCase()}!
                    </Text>
                    <Text style={[styles.notificationItemTime, { color: theme.textSecondary }]}>
                      Provider: {req.providerName} | Quote: {req.quote} PKR
                    </Text>
                  </View>
                ))
              ) : (
                userStore.getRequests().filter(r => r.providerId === `prov-${user.cnic}`).map((req, idx) => (
                  <View key={idx} style={[styles.notificationItem, { borderBottomColor: theme.border }]}>
                    <Text style={[styles.notificationItemText, { color: theme.textPrimary }]}>
                      💼 Job request for {req.service} from {req.customerName} is {req.status.toUpperCase()}!
                    </Text>
                    <Text style={[styles.notificationItemTime, { color: theme.textSecondary }]}>
                      Location: {req.location} | Quote: {req.quote} PKR
                    </Text>
                  </View>
                ))
              )}
            </ScrollView>
          </Animated.View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scrollContent: { padding: spacing.safeMargin, paddingBottom: spacing.xxl },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    marginBottom: spacing.xl,
    marginTop: spacing.md
  },
  welcomeText: { ...typography.body },
  nameText: { ...typography.title },
  headerIcons: { flexDirection: 'row', gap: spacing.sm },
  iconButton: { 
    width: 44, 
    height: 44, 
    borderRadius: 22, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  statusCard: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg
  },
  statusTitle: { ...typography.subtitle, fontWeight: 'bold' },
  statusSub: { ...typography.small },
  statsGrid: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginBottom: spacing.xl 
  },
  statItem: { 
    width: '31%', 
    padding: spacing.md, 
    borderRadius: radius.md,
    alignItems: 'center'
  },
  statValue: { ...typography.title, marginTop: spacing.xs },
  statLabel: { ...typography.micro },
  sectionTitle: { ...typography.subtitle, fontWeight: 'bold', marginBottom: spacing.md },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: spacing.xl
  },
  actionCard: {
    width: '48%',
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: spacing.md
  },
  actionIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm
  },
  actionText: { ...typography.small, textAlign: 'center', fontWeight: '500' },
  activityCard: {
    flexDirection: 'row',
    padding: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
    marginBottom: spacing.sm
  },
  activityIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md
  },
  activityTitle: { ...typography.body, fontWeight: 'bold' },
  activityMeta: { ...typography.small },
  activityPrice: { ...typography.subtitle, fontWeight: 'bold' },
  incomingRequestCard: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 2,
    marginBottom: spacing.lg,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  incomingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.xs,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  incomingTitle: {
    ...typography.subtitle,
  },
  incomingBody: {
    marginBottom: spacing.md,
    gap: 2,
  },
  incomingText: {
    ...typography.small,
  },
  incomingActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  acceptButton: {
    flex: 2,
    height: 44,
    borderRadius: radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  declineButton: {
    flex: 1,
    height: 44,
    borderRadius: radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    ...typography.small,
  },
  locationCard: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    marginBottom: spacing.lg,
  },
  locationCardTitle: {
    ...typography.micro,
    fontWeight: 'bold',
    marginBottom: spacing.xs,
  },
  locationInputRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
  },
  locationTextInput: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    ...typography.small,
  },
  locationButton: {
    height: 40,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  locationButtonText: {
    ...typography.small,
    fontWeight: 'bold',
  },
  notificationPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderWidth: 1,
    borderBottomWidth: 0,
    padding: spacing.lg,
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
    paddingBottom: spacing.sm,
  },
  notificationTitle: {
    ...typography.subtitle,
    fontWeight: 'bold',
  },
  notificationList: {
    flex: 1,
  },
  notificationItem: {
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  notificationItemText: {
    ...typography.body,
    marginBottom: 4,
  },
  notificationItemTime: {
    ...typography.micro,
  },
});
