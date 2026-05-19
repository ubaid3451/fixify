import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Brain, CaretDown, CaretUp } from 'phosphor-react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { colors, typography, spacing, radius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface AgentReasoningBannerProps {
  reasoning: string;
  confidenceScore?: number;
  agentName?: string;
}

export default function AgentReasoningBanner({ 
  reasoning, 
  confidenceScore, 
  agentName = "Matching Agent" 
}: AgentReasoningBannerProps) {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? colors.dark : colors.light;
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <View style={[
      styles.container, 
      { 
        backgroundColor: colorScheme === 'dark' ? 'rgba(245, 166, 35, 0.08)' : 'rgba(245, 166, 35, 0.05)',
        borderColor: theme.accentWarm 
      }
    ]}>
      <TouchableOpacity 
        style={styles.header} 
        onPress={() => setIsExpanded(!isExpanded)}
        activeOpacity={0.7}
      >
        <View style={styles.headerLeft}>
          <Brain size={20} color={theme.accentWarm} weight="fill" />
          <Text style={[styles.title, { color: theme.accentWarm }]}>
            {agentName} {confidenceScore ? `(${Math.round(confidenceScore * 100)}%)` : ''}
          </Text>
        </View>
        {isExpanded ? (
          <CaretUp size={18} color={theme.accentWarm} />
        ) : (
          <CaretDown size={18} color={theme.accentWarm} />
        )}
      </TouchableOpacity>

      {isExpanded && (
        <Animated.View entering={FadeIn} exiting={FadeOut} style={styles.content}>
          <Text style={[styles.reasoningText, { color: theme.textSecondary }]}>
            {reasoning}
          </Text>
          <View style={styles.tagRow}>
            <View style={[styles.tag, { backgroundColor: 'rgba(0, 212, 164, 0.1)' }]}>
              <Text style={[styles.tagText, { color: theme.accentPrimary }]}>AI Optimized</Text>
            </View>
            <View style={[styles.tag, { backgroundColor: 'rgba(74, 111, 165, 0.1)' }]}>
              <Text style={[styles.tagText, { color: theme.accentSubtle }]}>Trace Log: AGT-8812</Text>
            </View>
          </View>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.md,
    borderLeftWidth: 4,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    ...typography.small,
    fontFamily: 'Sora_600SemiBold',
    marginLeft: spacing.sm,
    textTransform: 'uppercase',
  },
  content: {
    marginTop: spacing.sm,
  },
  reasoningText: {
    ...typography.small,
    lineHeight: 18,
    marginBottom: spacing.md,
  },
  tagRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  tag: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 4,
  },
  tagText: {
    ...typography.micro,
    fontSize: 9,
  },
});
