// app.config.js
// Set EXPO_PUBLIC_API_BASE_URL to your laptop's local IP when testing on device.
// Find it with: ipconfig (Windows) → look for "IPv4 Address" on your WiFi adapter.
// Example: EXPO_PUBLIC_API_BASE_URL=http://192.168.1.5:8000

export default {
  expo: {
    name: 'Fixify',
    slug: 'Fixify-app',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/images/icon.png',
    scheme: 'Fixify',
    userInterfaceStyle: 'automatic',
    newArchEnabled: true,
    ios: { supportsTablet: true },
    android: {
      adaptiveIcon: {
        foregroundImage: './assets/images/adaptive-icon.png',
        backgroundColor: '#0D0F14',
      },
      package: 'com.Fixify.app',
    },
    web: {
      bundler: 'metro',
      output: 'static',
      favicon: './assets/images/favicon.png',
    },
    plugins: [
      'expo-router',
      [
        'expo-splash-screen',
        { image: './assets/images/splash-icon.png', imageWidth: 200, resizeMode: 'contain', backgroundColor: '#0D0F14' },
      ],
      'expo-speech-recognition',
    ],
    experiments: { typedRoutes: true },
    extra: {
      // Override via .env: EXPO_PUBLIC_API_BASE_URL=http://192.168.x.x:8000
      apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL || 'http://192.168.1.100:8000',
      eas: { projectId: 'Fixify-app' },
    },
  },
};
