import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    TextInput,
    Alert,
    Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, typography, spacing, radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import {
    ListChecks,
    Star,
    Wallet,
    Bell,
    SignOut,
    Gear,
    Wrench,
    Drop,
    Snowflake,
    Car,
    Microphone,
    PaperPlaneRight,
    Sun,
    Moon,
} from 'phosphor-react-native';
import Animated, {
    FadeInUp,
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withTiming,
    withDelay,
    Easing,
    FadeIn,
    FadeOut,
} from 'react-native-reanimated';

import { userStore, UserState } from '@/services/store';

import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from "expo-speech-recognition";

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function UserDashboard() {
    const router = useRouter();
    const colorScheme = useColorScheme();
    const theme = colorScheme === 'dark' ? colors.dark : colors.light;

    const [query, setQuery] = useState('');
    const [updateTick, setUpdateTick] = useState(0);

    // ── Voice state ────────────────────────────────────────────────────────
    const [isListening, setIsListening] = useState(false);
    const [partialText, setPartialText] = useState('');
    const [showVoiceModal, setShowVoiceModal] = useState(false);
    const voiceActive = useRef(false); // guards against stale-closure race

    // ── Ripple animation ───────────────────────────────────────────────────
    const pulseScale1 = useSharedValue(1);
    const pulseOpacity1 = useSharedValue(0.6);
    const pulseScale2 = useSharedValue(1);
    const pulseOpacity2 = useSharedValue(0.6);

    useEffect(() => {
        if (isListening) {
            pulseScale1.value = withRepeat(
                withTiming(2, { duration: 1500, easing: Easing.out(Easing.ease) }),
                -1,
                false
            );
            pulseOpacity1.value = withRepeat(
                withTiming(0, { duration: 1500, easing: Easing.out(Easing.ease) }),
                -1,
                false
            );
            pulseScale2.value = withDelay(
                750,
                withRepeat(
                    withTiming(2, { duration: 1500, easing: Easing.out(Easing.ease) }),
                    -1,
                    false
                )
            );
            pulseOpacity2.value = withDelay(
                750,
                withRepeat(
                    withTiming(0, { duration: 1500, easing: Easing.out(Easing.ease) }),
                    -1,
                    false
                )
            );
        } else {
            pulseScale1.value = withTiming(1, { duration: 300 });
            pulseOpacity1.value = withTiming(0.6, { duration: 300 });
            pulseScale2.value = withTiming(1, { duration: 300 });
            pulseOpacity2.value = withTiming(0.6, { duration: 300 });
        }
    }, [isListening]);

    const animatedRipple1 = useAnimatedStyle(() => ({
        transform: [{ scale: pulseScale1.value }],
        opacity: pulseOpacity1.value,
    }));

    const animatedRipple2 = useAnimatedStyle(() => ({
        transform: [{ scale: pulseScale2.value }],
        opacity: pulseOpacity2.value,
    }));

    // ── Register Voice event handlers ──────────────────────────────────────
    useSpeechRecognitionEvent("start", () => {
        setIsListening(true);
        setShowVoiceModal(true);
        setPartialText('Boliye, mein sun raha hoon…');
        voiceActive.current = true;
    });

    useSpeechRecognitionEvent("end", () => {
        setIsListening(false);
        voiceActive.current = false;
    });

    useSpeechRecognitionEvent("result", (event) => {
        const best = event.results[0]?.transcript || "";
        if (best) {
            setQuery(best);
            setPartialText(best);
        }
    });

    useSpeechRecognitionEvent("error", (event) => {
        console.log("Speech recognition error:", event.error, event.message);
        setIsListening(false);
        voiceActive.current = false;
        setShowVoiceModal(false);
        if (event.error !== "no-speech" && event.error !== "aborted") {
            Alert.alert("Voice Recognition Error", event.message || "Failed to recognize speech.");
        }
    });

    // ── Store subscription ─────────────────────────────────────────────────
    useEffect(() => {
        const unsubscribe = userStore.subscribe(() =>
            setUpdateTick((t) => t + 1)
        );
        return unsubscribe;
    }, []);

    // ── Derived data from store ────────────────────────────────────────────
    const user: UserState = userStore.getUser() || {
        name: 'Guest User',
        email: 'guest@Fixify.com',
        cnic: '00000-0000000-0',
        phone: '0300-0000000',
        role: 'user',
        location: 'G-13, Islamabad',
    };

    const [activeLocation, setActiveLocation] = useState(
        user.location || 'G-13, Islamabad'
    );
    const [showNotifications, setShowNotifications] = useState(false);

    const userRequests = userStore
        .getRequests()
        .filter((r: any) => r.customerName === user.name);
    const activeJobsCount = userRequests.filter(
        (r: any) => r.status !== 'completed' && r.status !== 'declined'
    ).length;
    const spentAmount = userRequests
        .filter((r: any) => r.status === 'completed')
        .reduce((sum: number, r: any) => sum + parseFloat(r.quote || '0'), 0);
    const reviewsCount = userRequests.filter(
        (r: any) => r.status === 'completed'
    ).length;

    // ── Handlers ───────────────────────────────────────────────────────────
    const handleUpdateLocation = () => {
        userStore.setUser({ ...user, location: activeLocation });
        Alert.alert('Success', 'Your active location has been updated!');
    };

    const handleSend = () => {
        if (!query.trim()) return;
        router.push({ pathname: '/intent', params: { query } });
    };

    /**
     * Start real-time voice recognition.
     */
    const handleMicPress = async () => {
        // ── Guard: already listening ────────────────────────────────────────
        if (isListening) {
            await stopListening();
            return;
        }

        try {
            const permissions = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
            if (!permissions.granted) {
                Alert.alert(
                    'Permission Required',
                    'Microphone and Speech Recognition permissions are required to use this feature.'
                );
                return;
            }

            setPartialText('Boliye, mein sun raha hoon…');
            setIsListening(true);
            setShowVoiceModal(true);
            voiceActive.current = true;

            ExpoSpeechRecognitionModule.start({
                lang: "ur-PK",
                interimResults: true,
            });
        } catch (err: any) {
            voiceActive.current = false;
            setIsListening(false);
            setShowVoiceModal(false);

            Alert.alert(
                'Could Not Start Voice',
                err?.message ?? 'Please check microphone permissions and try again.'
            );
        }
    };

    /** Gracefully stop the recognizer and dismiss the modal. */
    const stopListening = async () => {
        voiceActive.current = false;
        setIsListening(false);
        setShowVoiceModal(false);
        setPartialText('');

        try {
            ExpoSpeechRecognitionModule.stop();
        } catch {
            // Already stopped — safe to ignore.
        }
    };

    // ── Render ─────────────────────────────────────────────────────────────
    return (
        <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bgBase }]}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* ── Header ── */}
                <View style={styles.header}>
                    <View>
                        <Text style={[styles.welcomeText, { color: theme.textSecondary }]}>
                            Assalam-o-Alaikum,
                        </Text>
                        <Text style={[styles.nameText, { color: theme.textPrimary }]}>
                            {user.name}
                        </Text>
                        <Text
                            style={{
                                ...typography.micro,
                                color: theme.textSecondary,
                                marginTop: 4,
                            }}
                        >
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

                {/* ── Active Location ── */}
                <View
                    style={[
                        styles.locationCard,
                        { backgroundColor: theme.bgSurface, borderColor: theme.border },
                    ]}
                >
                    <Text
                        style={[styles.locationCardTitle, { color: theme.textSecondary }]}
                    >
                        📍 MY ACTIVE LOCATION
                    </Text>
                    <View style={styles.locationInputRow}>
                        <TextInput
                            style={[
                                styles.locationTextInput,
                                { color: theme.textPrimary, borderColor: theme.border },
                            ]}
                            value={activeLocation}
                            onChangeText={setActiveLocation}
                            placeholder="Enter your current location..."
                            placeholderTextColor={theme.textDisabled}
                        />
                        <TouchableOpacity
                            style={[
                                styles.locationButton,
                                { backgroundColor: theme.accentPrimary },
                            ]}
                            onPress={handleUpdateLocation}
                        >
                            <Text
                                style={[
                                    styles.locationButtonText,
                                    { color: colors.dark.bgBase },
                                ]}
                            >
                                Save
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* ── Stats Grid ── */}
                <View style={styles.statsGrid}>
                    <View style={[styles.statItem, { backgroundColor: theme.bgSurface }]}>
                        <ListChecks size={20} color={theme.accentPrimary} weight="duotone" />
                        <Text style={[styles.statValue, { color: theme.textPrimary }]}>
                            {activeJobsCount}
                        </Text>
                        <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                            Active Jobs
                        </Text>
                    </View>
                    <View style={[styles.statItem, { backgroundColor: theme.bgSurface }]}>
                        <Star size={20} color={theme.accentPrimary} weight="duotone" />
                        <Text style={[styles.statValue, { color: theme.textPrimary }]}>
                            {reviewsCount}
                        </Text>
                        <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                            Reviews Given
                        </Text>
                    </View>
                    <View style={[styles.statItem, { backgroundColor: theme.bgSurface }]}>
                        <Wallet size={20} color={theme.accentPrimary} weight="duotone" />
                        <Text style={[styles.statValue, { color: theme.textPrimary }]}>
                            {spentAmount.toLocaleString()}
                        </Text>
                        <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                            Spent (PKR)
                        </Text>
                    </View>
                </View>

                {/* ── Voice / Search Box ── */}
                <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
                    What do you need today?
                </Text>
                <View
                    style={[
                        styles.inputContainer,
                        { backgroundColor: theme.bgSurface, borderColor: theme.border },
                    ]}
                >
                    <TouchableOpacity
                        onPress={handleMicPress}
                        style={styles.micButtonContainer}
                        activeOpacity={0.6}
                    >
                        <Microphone
                            size={24}
                            color={isListening ? theme.accentDanger : theme.accentPrimary}
                            weight={isListening ? 'fill' : 'regular'}
                        />
                    </TouchableOpacity>
                    <TextInput
                        style={[
                            styles.input,
                            { color: theme.textPrimary, marginLeft: spacing.sm },
                        ]}
                        placeholder="e.g. AC service karwani hai..."
                        placeholderTextColor={theme.textDisabled}
                        value={query}
                        onChangeText={setQuery}
                        onSubmitEditing={handleSend}
                    />
                    <TouchableOpacity
                        onPress={handleSend}
                        style={[
                            styles.sendIconContainer,
                            { backgroundColor: theme.accentPrimary },
                        ]}
                    >
                        <PaperPlaneRight size={18} color="#fff" weight="bold" />
                    </TouchableOpacity>
                </View>

                {/* ── Quick Services ── */}
                <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
                    Services Available
                </Text>
                <View style={styles.actionGrid}>
                    {[
                        { name: 'Electrician', roleKey: 'electrician', icon: Wrench, color: theme.accentWarm },
                        { name: 'Plumber', roleKey: 'plumber', icon: Drop, color: theme.accentPrimary },
                        { name: 'AC Repair', roleKey: 'ac_repair', icon: Snowflake, color: '#4CC9F0' },
                        { name: 'Mechanic', roleKey: 'mechanic', icon: Car, color: '#FF6B6B' },
                    ].map((action, idx) => {
                        const ActionIcon = action.icon;
                        return (
                            <TouchableOpacity
                                key={idx}
                                style={[
                                    styles.actionCard,
                                    { backgroundColor: theme.bgSurface, borderColor: theme.border },
                                ]}
                                onPress={() => {
                                    const registeredUsers = userStore.getRegisteredUsers();
                                    const providerExists = registeredUsers.some(
                                        (u: any) => u.role === action.roleKey
                                    );
                                    if (!providerExists) {
                                        Alert.alert(
                                            'Service Unavailable',
                                            `No ${action.name} available right now`
                                        );
                                        return;
                                    }
                                    router.push({
                                        pathname: '/intent',
                                        params: { query: `${action.name} service` },
                                    });
                                }}
                            >
                                <View
                                    style={[
                                        styles.actionIconContainer,
                                        { backgroundColor: action.color + '20' },
                                    ]}
                                >
                                    <ActionIcon size={28} color={action.color} weight="fill" />
                                </View>
                                <Text style={[styles.actionText, { color: theme.textPrimary }]}>
                                    Request {action.name}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {/* ── Recent Bookings ── */}
                <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
                    Recent Bookings
                </Text>
                {userRequests.length === 0 ? (
                    <View
                        style={[
                            styles.activityCard,
                            {
                                backgroundColor: theme.bgSurface,
                                padding: spacing.lg,
                                justifyContent: 'center',
                            },
                        ]}
                    >
                        <Text
                            style={{
                                ...typography.body,
                                color: theme.textSecondary,
                                textAlign: 'center',
                            }}
                        >
                            No bookings found. Your job history will show up here.
                        </Text>
                    </View>
                ) : (
                    userRequests.map((req: any) => (
                        <TouchableOpacity
                            key={req.id}
                            style={[
                                styles.activityCard,
                                {
                                    backgroundColor: theme.bgSurface,
                                    padding: spacing.md,
                                    marginBottom: spacing.sm,
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    borderRadius: radius.md,
                                },
                            ]}
                            onPress={() =>
                                router.push({
                                    pathname: '/status',
                                    params: { bookingId: req.id },
                                })
                            }
                        >
                            <View
                                style={[
                                    styles.activityIcon,
                                    {
                                        backgroundColor: theme.accentPrimary + '15',
                                        width: 44,
                                        height: 44,
                                        borderRadius: 22,
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        marginRight: spacing.md,
                                    },
                                ]}
                            >
                                <ListChecks size={22} color={theme.accentPrimary} />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text
                                    style={[
                                        styles.activityTitle,
                                        { color: theme.textPrimary, ...typography.subtitle },
                                    ]}
                                >
                                    {req.service}
                                </Text>
                                <Text
                                    style={[
                                        styles.activityMeta,
                                        { color: theme.textSecondary, ...typography.small },
                                    ]}
                                >
                                    {req.providerName} · {req.status.toUpperCase()}
                                </Text>
                            </View>
                            <Text
                                style={[
                                    styles.activityPrice,
                                    {
                                        color: theme.textPrimary,
                                        ...typography.body,
                                        fontWeight: 'bold',
                                    },
                                ]}
                            >
                                Rs {req.quote}
                            </Text>
                        </TouchableOpacity>
                    ))
                )}
            </ScrollView>

            {/* ── Notifications Overlay ── */}
            {showNotifications && (
                <View
                    style={[
                        StyleSheet.absoluteFill,
                        { backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 999 },
                    ]}
                >
                    <Animated.View
                        entering={FadeInUp.duration(300)}
                        style={[
                            styles.notificationPanel,
                            { backgroundColor: theme.bgSurface, borderColor: theme.border },
                        ]}
                    >
                        <View style={styles.notificationHeader}>
                            <Text
                                style={[styles.notificationTitle, { color: theme.textPrimary }]}
                            >
                                Notifications
                            </Text>
                            <TouchableOpacity onPress={() => setShowNotifications(false)}>
                                <Text style={{ color: theme.accentDanger, fontWeight: 'bold' }}>
                                    Close
                                </Text>
                            </TouchableOpacity>
                        </View>
                        <ScrollView style={styles.notificationList}>
                            <View
                                style={[
                                    styles.notificationItem,
                                    { borderBottomColor: theme.border },
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.notificationItemText,
                                        { color: theme.textPrimary },
                                    ]}
                                >
                                    🔔 Welcome to Fixify! Any service, right now.
                                </Text>
                                <Text
                                    style={[
                                        styles.notificationItemTime,
                                        { color: theme.textSecondary },
                                    ]}
                                >
                                    Just now
                                </Text>
                            </View>
                            {userStore
                                .getRequests()
                                .filter((r: any) => r.customerName === user.name)
                                .map((req: any, idx: number) => (
                                    <View
                                        key={idx}
                                        style={[
                                            styles.notificationItem,
                                            { borderBottomColor: theme.border },
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.notificationItemText,
                                                { color: theme.textPrimary },
                                            ]}
                                        >
                                            📌 Request for {req.service} is {req.status.toUpperCase()}
                                            !
                                        </Text>
                                        <Text
                                            style={[
                                                styles.notificationItemTime,
                                                { color: theme.textSecondary },
                                            ]}
                                        >
                                            Provider: {req.providerName} | Quote: {req.quote} PKR
                                        </Text>
                                    </View>
                                ))}
                        </ScrollView>
                    </Animated.View>
                </View>
            )}

            {/* ── Real-time Voice Listening Modal ── */}
            {showVoiceModal && (
                <View
                    style={[
                        StyleSheet.absoluteFill,
                        {
                            backgroundColor: 'rgba(0,0,0,0.85)',
                            zIndex: 1000,
                            justifyContent: 'center',
                            alignItems: 'center',
                        },
                    ]}
                >
                    <Animated.View
                        entering={FadeIn.duration(300)}
                        exiting={FadeOut.duration(200)}
                        style={styles.voiceModalContent}
                    >
                        <Text style={[styles.voiceModalTitle, { color: '#fff' }]}>
                            Fixify Voice Assistant
                        </Text>

                        {/* Ripple waves */}
                        <View style={styles.rippleContainer}>
                            <Animated.View
                                style={[
                                    styles.rippleCircle,
                                    { borderColor: theme.accentPrimary },
                                    animatedRipple1,
                                ]}
                            />
                            <Animated.View
                                style={[
                                    styles.rippleCircle,
                                    { borderColor: theme.accentPrimary },
                                    animatedRipple2,
                                ]}
                            />
                            <View
                                style={[
                                    styles.micIconInner,
                                    { backgroundColor: theme.accentPrimary },
                                ]}
                            >
                                <Microphone size={36} color="#fff" weight="fill" />
                            </View>
                        </View>

                        {/* Live transcript — real speech only, no hardcoded text */}
                        <Text style={[styles.voiceModalText, { color: '#fff' }]}>
                            {partialText || 'Boliye, mein sun raha hoon…'}
                        </Text>

                        <TouchableOpacity
                            style={[
                                styles.cancelVoiceButton,
                                { backgroundColor: theme.accentDanger },
                            ]}
                            onPress={stopListening}
                        >
                            <Text style={styles.cancelVoiceButtonText}>Cancel</Text>
                        </TouchableOpacity>
                    </Animated.View>
                </View>
            )}
        </SafeAreaView>
    );
}

// ---------------------------------------------------------------------------
// Styles  (unchanged from original so the visual output stays identical)
// ---------------------------------------------------------------------------
const styles = StyleSheet.create({
    safeArea: { flex: 1 },
    scrollContent: { padding: spacing.safeMargin, paddingBottom: spacing.xxl },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.xl,
        marginTop: spacing.md,
    },
    welcomeText: { ...typography.body },
    nameText: { ...typography.title },
    headerIcons: { flexDirection: 'row', gap: spacing.sm },
    iconButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: spacing.xl,
    },
    statItem: {
        width: '31%',
        padding: spacing.md,
        borderRadius: radius.md,
        alignItems: 'center',
    },
    statValue: { ...typography.title, marginTop: spacing.xs },
    statLabel: { ...typography.micro, textAlign: 'center' },
    sectionTitle: {
        ...typography.subtitle,
        fontWeight: 'bold',
        marginBottom: spacing.md,
        marginTop: spacing.sm,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 56,
        borderRadius: radius.md,
        borderWidth: 1,
        paddingHorizontal: spacing.md,
        marginBottom: spacing.lg,
    },
    inputIcon: { marginRight: spacing.sm },
    input: { flex: 1, ...typography.body },
    sendIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: spacing.xl,
    },
    actionCard: {
        width: '48%',
        padding: spacing.md,
        borderRadius: radius.md,
        borderWidth: 1,
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    actionIconContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    actionText: { ...typography.small, textAlign: 'center', fontWeight: '500' },
    activityCard: {
        flexDirection: 'row',
        padding: spacing.md,
        borderRadius: radius.md,
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    activityIcon: {
        width: 44,
        height: 44,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing.md,
    },
    activityTitle: { ...typography.body, fontWeight: 'bold' },
    activityMeta: { ...typography.small },
    activityPrice: { ...typography.subtitle, fontWeight: 'bold' },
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
    locationButtonText: { ...typography.small, fontWeight: 'bold' },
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
    notificationTitle: { ...typography.subtitle, fontWeight: 'bold' },
    notificationList: { flex: 1 },
    notificationItem: { paddingVertical: spacing.md, borderBottomWidth: 1 },
    notificationItemText: { ...typography.body, marginBottom: 4 },
    notificationItemTime: { ...typography.micro },
    micButtonContainer: {
        padding: spacing.xs,
        justifyContent: 'center',
        alignItems: 'center',
    },
    voiceModalContent: {
        width: '85%',
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing.xl,
    },
    voiceModalTitle: {
        ...typography.subtitle,
        fontWeight: 'bold',
        marginBottom: spacing.xxl,
    },
    rippleContainer: {
        width: 160,
        height: 160,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.xxl,
    },
    rippleCircle: {
        position: 'absolute',
        width: 100,
        height: 100,
        borderRadius: 50,
        borderWidth: 3,
    },
    micIconInner: {
        width: 76,
        height: 76,
        borderRadius: 38,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },
    voiceModalText: {
        ...typography.body,
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: spacing.xxl,
        height: 80,
        fontStyle: 'italic',
    },
    cancelVoiceButton: {
        paddingHorizontal: spacing.xl,
        paddingVertical: spacing.md,
        borderRadius: radius.md,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cancelVoiceButtonText: {
        ...typography.subtitle,
        color: '#fff',
        fontWeight: 'bold',
    },
});