import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { useFonts as useSora, Sora_500Medium, Sora_600SemiBold, Sora_700Bold } from '@expo-google-fonts/sora';
import { useFonts as useJakarta, PlusJakartaSans_400Regular, PlusJakartaSans_500Medium } from '@expo-google-fonts/plus-jakarta-sans';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useColorScheme } from '@/hooks/use-color-scheme';

SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  initialRouteName: 'index',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  const [soraLoaded] = useSora({
    Sora_500Medium,
    Sora_600SemiBold,
    Sora_700Bold,
  });

  const [jakartaLoaded] = useJakarta({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
  });

  useEffect(() => {
    if (soraLoaded && jakartaLoaded) {
      SplashScreen.hideAsync();
    }
  }, [soraLoaded, jakartaLoaded]);

  if (!soraLoaded || !jakartaLoaded) {
    return null;
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="auth/login" />
        <Stack.Screen name="auth/signup" />
        <Stack.Screen name="dashboard/user" />
        <Stack.Screen name="dashboard/electrician" />
        <Stack.Screen name="dashboard/plumber" />
        <Stack.Screen name="dashboard/mechanic" />
        <Stack.Screen name="dashboard/ac_repair" />
        <Stack.Screen name="dashboard/[role]" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="intent" />
        <Stack.Screen name="matching" />
        <Stack.Screen name="booking" />
        <Stack.Screen name="status" />
        <Stack.Screen name="feedback" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
        <Stack.Screen name="dispute" options={{ presentation: 'modal' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
