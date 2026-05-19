import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, Image } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  FadeIn
} from 'react-native-reanimated';
import { colors, typography, spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function Splash() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? colors.dark : colors.light;

  const logoScale = useSharedValue(0.8);
  const logoOpacity = useSharedValue(0);

  useEffect(() => {
    // Animate logo in
    logoScale.value = withTiming(1, { duration: 800, easing: Easing.out(Easing.cubic) });
    logoOpacity.value = withTiming(1, { duration: 800, easing: Easing.out(Easing.cubic) });

    // Navigate to login after delay
    const timer = setTimeout(() => {
      router.replace('/auth/login');
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: logoOpacity.value,
      transform: [{ scale: logoScale.value }],
    };
  });

  return (
    <View style={[styles.container, { backgroundColor: theme.bgBase }]}>
      <Animated.View style={[styles.logoContainer, animatedStyle]}>
        <Image 
          source={require('@/assets/images/logo.png')} 
          style={styles.logoImage}
          resizeMode="contain"
        />
        <Text style={[styles.title, { color: theme.textPrimary }]}>Fixify</Text>
        <Text style={[styles.subtitle, { color: theme.accentPrimary }]}>Fixify: Any service, right now</Text>
      </Animated.View>

      <Animated.View entering={FadeIn.delay(800).duration(800)} style={styles.footer}>
        <Text style={[styles.footerText, { color: theme.textSecondary }]}>
          Agentic Service Orchestrator
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
  },
  logoImage: {
    width: 140,
    height: 140,
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.hero,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    fontFamily: 'Sora_500Medium',
  },
  footer: {
    position: 'absolute',
    bottom: spacing.xxl,
  },
  footerText: {
    ...typography.micro,
    textTransform: 'uppercase',
  },
});
