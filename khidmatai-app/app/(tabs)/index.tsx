import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  KeyboardAvoidingView,
  Platform,
  Appearance,
  Alert,
  Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, typography, spacing, radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Microphone, PaperPlaneRight, Moon, Sun, Wrench, Drop, Snowflake, BookOpen, Scissors, Car } from 'phosphor-react-native';
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from "expo-speech-recognition";
import { userStore } from '@/services/store';

const CATEGORIES = [
  { id: '1', name: 'Electrician', icon: Wrench },
  { id: '2', name: 'Plumber', icon: Drop },
  { id: '3', name: 'AC Tech', icon: Snowflake },
  { id: '4', name: 'Tutor', icon: BookOpen },
  { id: '5', name: 'Beautician', icon: Scissors },
  { id: '6', name: 'Mechanic', icon: Car },
];

const RECENT = ['AC Repair', 'Plumber', 'Tutor'];

export default function HomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? colors.dark : colors.light;
  
  const user = userStore.getUser();
  React.useEffect(() => {
    if (user) {
      router.replace(`/dashboard/${user.role}` as any);
    }
  }, [user]);
  
  const [query, setQuery] = useState('');
  const [isListening, setIsListening] = useState(false);

  useSpeechRecognitionEvent("start", () => setIsListening(true));
  useSpeechRecognitionEvent("end", () => setIsListening(false));
  useSpeechRecognitionEvent("result", (event) => {
    setQuery(event.results[0]?.transcript || "");
  });
  useSpeechRecognitionEvent("error", (event) => {
    console.log("Speech recognition error:", event.error, event.message);
    setIsListening(false);
  });

  const handleSend = (text?: string) => {
    const finalQuery = text || query;
    if (!finalQuery.trim()) return;
    router.push({ pathname: '/intent', params: { query: finalQuery } });
  };

  const toggleListening = async () => {
    if (isListening) {
      ExpoSpeechRecognitionModule.stop();
    } else {
      const permissions = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!permissions.granted) return;
      // lang: "en-US" handles English well, and "ur-PK" for Urdu. 
      // Using a slightly more generic lang or multiple starts isn't possible, 
      // but "en-US" often captures English better while ur-PK captures Urdu.
      ExpoSpeechRecognitionModule.start({
        lang: "en-US", 
        interimResults: true,
      });
    }
  };

  const handleCategoryPress = (name: string) => {
    const activeCategories = ['Electrician', 'Plumber', 'AC Tech', 'Mechanic', 'AC Repair'];
    if (!activeCategories.includes(name)) {
      Alert.alert(
        "Coming Soon",
        `${name} services are coming soon to Fixify! Stay tuned.`,
        [{ text: "OK" }]
      );
      return;
    }

    // Map service category to the registered role key
    let roleKey = '';
    if (name === 'Electrician') roleKey = 'electrician';
    else if (name === 'Plumber') roleKey = 'plumber';
    else if (name === 'AC Tech' || name === 'AC Repair') roleKey = 'ac_repair';
    else if (name === 'Mechanic') roleKey = 'mechanic';

    if (roleKey) {
      const registeredUsers = userStore.getRegisteredUsers();
      const providerExists = registeredUsers.some(u => u.role === roleKey);
      if (!providerExists) {
        Alert.alert("Service Unavailable", `No ${name} available right now`);
        return;
      }
    }

    handleSend(name);
  };

  const toggleTheme = () => {
    const next = colorScheme === 'dark' ? 'light' : 'dark';
    userStore.setThemePreference(next);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.bgBase }]}>
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.logoRow}>
              <Image 
                source={require('@/assets/images/logo.png')} 
                style={styles.headerLogo}
                resizeMode="contain"
              />
              <Text style={[styles.logoWordmark, { color: theme.textPrimary }]}>Fixify</Text>
            </View>
            <TouchableOpacity style={styles.themeToggle} onPress={toggleTheme}>
              {colorScheme === 'dark' ? (
                <Sun size={24} color={theme.textPrimary} />
              ) : (
                <Moon size={24} color={theme.textPrimary} />
              )}
            </TouchableOpacity>
          </View>

          {/* Hero Area */}
          <View style={styles.heroArea}>
            <Text style={[styles.heroText, { color: theme.textPrimary }]}>Koi bhi service, abhi</Text>
            <Text style={[styles.heroSubText, { color: theme.textSecondary }]}>Fixify: Any service, right now</Text>
          </View>

          {/* Recent Requests Chips */}
          <View style={styles.recentContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {RECENT.map((item, index) => (
                <TouchableOpacity 
                  key={index} 
                  style={[styles.chip, { backgroundColor: theme.bgElevated }]}
                  onPress={() => handleCategoryPress(item)}
                >
                  <Text style={[styles.chipText, { color: theme.textPrimary }]}>{item}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Quick Category Grid 2x3 */}
          <View style={styles.gridContainer}>
            {CATEGORIES.map((cat) => {
              const IconComponent = cat.icon;
              return (
                <TouchableOpacity 
                  key={cat.id} 
                  style={[styles.gridCard, { backgroundColor: theme.bgSurface, borderColor: theme.border }]}
                  onPress={() => handleCategoryPress(cat.name)}
                >
                  <IconComponent size={28} color={theme.accentPrimary} weight="duotone" />
                  <Text style={[styles.gridText, { color: theme.textPrimary }]}>{cat.name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.dividerContainer}>
            <View style={[styles.dividerLine, { backgroundColor: theme.border }]} />
            <Text style={[styles.dividerText, { color: theme.textSecondary }]}>OR TYPE BELOW</Text>
            <View style={[styles.dividerLine, { backgroundColor: theme.border }]} />
          </View>

        </ScrollView>

        {/* Input Area */}
        <View style={[styles.inputArea, { backgroundColor: theme.bgBase, borderTopColor: theme.border }]}>
          <View style={[styles.inputContainer, { backgroundColor: theme.bgElevated, borderColor: isListening ? theme.accentWarm : theme.border }]}>
            <TouchableOpacity onPress={toggleListening} activeOpacity={0.7}>
              <Microphone 
                size={24} 
                color={isListening ? theme.accentWarm : theme.accentPrimary} 
                weight={isListening ? "fill" : "regular"}
                style={styles.inputIcon} 
              />
            </TouchableOpacity>
            <TextInput
              style={[styles.input, { color: theme.textPrimary }]}
              placeholder={isListening ? "Listening..." : "Apni zaroorat likhein..."}
              placeholderTextColor={theme.textDisabled}
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={() => handleSend(query)}
              returnKeyType="send"
            />
          </View>
          <TouchableOpacity 
            style={[styles.sendButton, { backgroundColor: theme.accentPrimary }]}
            onPress={() => handleSend(query)}
            activeOpacity={0.8}
          >
            <Text style={[styles.sendButtonText, { color: colors.dark.bgBase }]}>Send</Text>
            <PaperPlaneRight size={20} color={colors.dark.bgBase} weight="bold" />
          </TouchableOpacity>
        </View>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.safeMargin,
    paddingBottom: spacing.xl,
  },
  header: {
    height: 56,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  logoWordmark: {
    ...typography.title,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerLogo: {
    width: 32,
    height: 32,
  },
  themeToggle: {
    padding: spacing.xs,
  },
  heroArea: {
    height: 180,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroText: {
    ...typography.hero,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  heroSubText: {
    ...typography.body,
    textAlign: 'center',
  },
  recentContainer: {
    marginBottom: spacing.lg,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    marginRight: spacing.sm,
  },
  chipText: {
    ...typography.small,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  gridCard: {
    width: '48%',
    height: 90,
    borderRadius: radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  gridText: {
    ...typography.small,
    marginTop: spacing.sm,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    ...typography.micro,
    paddingHorizontal: spacing.md,
  },
  inputArea: {
    paddingHorizontal: spacing.safeMargin,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    paddingHorizontal: spacing.sm,
    marginBottom: spacing.md,
  },
  inputIcon: {
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    ...typography.body,
  },
  sendButton: {
    height: 52,
    borderRadius: radius.sm,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonText: {
    ...typography.subtitle,
    marginRight: spacing.xs,
  },
});
