import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { MapPin, Wrench, NavigationArrow } from 'phosphor-react-native';
import { colors, typography, spacing, radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { LiveMapProps } from './LiveMapProps';

export default function LiveMapWeb({
  customerLocation = { latitude: 33.6403, longitude: 72.9730 },
  customerName = "Your Location",
  customerDescription = "G-13, Islamabad",
  providerLocation = { latitude: 33.6435, longitude: 72.9785 },
  providerName = "Provider",
  providerStatus = "pending",
  style
}: LiveMapProps) {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? colors.dark : colors.light;

  const [pulse, setPulse] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setPulse(p => !p);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const showProvider = providerStatus !== 'pending' && providerStatus !== 'declined' && providerStatus !== 'confirmed';

  return (
    <View style={[styles.container, { backgroundColor: theme.bgElevated }, style]}>
      {/* Tech Grid Overlay */}
      <View style={styles.gridContainer}>
        {Array.from({ length: 8 }).map((_, i) => (
          <View key={`h-${i}`} style={[styles.gridLineH, { borderColor: theme.border, top: `${i * 14}%` }]} />
        ))}
        {Array.from({ length: 8 }).map((_, i) => (
          <View key={`v-${i}`} style={[styles.gridLineV, { borderColor: theme.border, left: `${i * 14}%` }]} />
        ))}
      </View>

      {/* Path vector line (simulated) */}
      {showProvider && (
        <View style={[styles.pathLine, { borderColor: theme.accentWarm }]} />
      )}

      {/* Customer Pin */}
      <View style={[styles.pinWrapper, { left: '40%', top: '50%' }]}>
        <View style={[styles.pinCircle, { backgroundColor: theme.accentPrimary }]}>
          <MapPin size={18} color={colors.dark.bgBase} weight="fill" />
        </View>
        <Text style={[styles.pinLabel, { color: theme.textPrimary }]}>{customerDescription}</Text>
      </View>

      {/* Provider Pin */}
      {showProvider ? (
        <View style={[styles.pinWrapper, { right: '25%', top: '30%' }]}>
          <View style={[
            styles.pinCircle, 
            { backgroundColor: theme.accentWarm },
            pulse && { transform: [{ scale: 1.15 }] }
          ]}>
            <Wrench size={18} color={colors.dark.bgBase} weight="fill" />
          </View>
          <Text style={[styles.pinLabel, { color: theme.textPrimary }]}>
            {providerName} {
              providerStatus === 'completed'
                ? '(Job Done)'
                : providerStatus === 'accepted'
                ? '(Working)'
                : '(En Route)'
            }
          </Text>
        </View>
      ) : null}

      {/* HUD Info Box */}
      <View style={[styles.hudContainer, { backgroundColor: theme.bgSurface, borderColor: theme.border }]}>
        <View style={styles.hudHeader}>
          <NavigationArrow size={16} color={theme.accentPrimary} weight="fill" />
          <Text style={[styles.hudTitle, { color: theme.accentPrimary }]}>LIVE DISPATCH TRACKER (WEB)</Text>
        </View>
        <Text style={[styles.hudText, { color: theme.textSecondary }]}>
          Status: <Text style={{ color: theme.textPrimary, fontFamily: 'Sora_600SemiBold' }}>
            {providerStatus === 'pending' 
              ? 'Awaiting Accept...' 
              : providerStatus === 'confirmed' 
              ? 'Booking Confirmed' 
              : providerStatus === 'completed'
              ? 'Job Completed ✓'
              : providerStatus === 'accepted'
              ? 'Working On Site'
              : 'Provider En Route'}
          </Text>
        </Text>
        <Text style={[styles.hudText, { color: theme.textSecondary }]}>
          Lat/Lng: {customerLocation.latitude.toFixed(4)}, {customerLocation.longitude.toFixed(4)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: '100%',
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 200,
  },
  gridContainer: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.15,
  },
  gridLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    borderStyle: 'dashed',
    borderWidth: 1,
  },
  gridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    borderStyle: 'dashed',
    borderWidth: 1,
  },
  pathLine: {
    position: 'absolute',
    left: '42%',
    top: '34%',
    width: '35%',
    height: '20%',
    borderWidth: 2,
    borderStyle: 'dashed',
    transform: [{ rotate: '-25deg' }],
    opacity: 0.6,
  },
  pinWrapper: {
    position: 'absolute',
    alignItems: 'center',
  },
  pinCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  pinLabel: {
    ...typography.micro,
    fontFamily: 'Sora_600SemiBold',
    marginTop: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    color: '#fff',
    borderRadius: 4,
  },
  hudContainer: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    padding: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  hudHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  hudTitle: {
    ...typography.micro,
    fontFamily: 'Sora_600SemiBold',
    marginLeft: 6,
  },
  hudText: {
    ...typography.micro,
    marginBottom: 2,
  },
});
