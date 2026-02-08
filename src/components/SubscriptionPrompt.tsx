import React from 'react';
import {StyleSheet, Text, View, TouchableOpacity} from 'react-native';
import {colors, spacing, typography, borderRadius} from '../theme/theme';
import {useAppStore} from '../store/useAppStore';

interface SubscriptionPromptProps {
  onUpgrade: () => void;
}

export function SubscriptionPrompt({onUpgrade}: SubscriptionPromptProps) {
  const subscription = useAppStore((s) => s.subscription);

  if (!subscription.isTrialActive || !subscription.trialEndDate) return null;

  const daysLeft = Math.max(
    0,
    Math.ceil(
      (new Date(subscription.trialEndDate).getTime() - Date.now()) /
        (1000 * 60 * 60 * 24),
    ),
  );

  if (daysLeft > 3) return null;

  return (
    <TouchableOpacity style={styles.banner} onPress={onUpgrade}>
      <View style={styles.content}>
        <Text style={styles.icon}>⏰</Text>
        <View style={styles.textWrap}>
          <Text style={styles.title}>
            {daysLeft === 0
              ? 'Trial expires today!'
              : `${daysLeft} day${daysLeft > 1 ? 's' : ''} left in trial`}
          </Text>
          <Text style={styles.subtitle}>Tap to subscribe and keep your streak</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.warningAmber,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 24,
    marginRight: spacing.sm,
  },
  textWrap: {
    flex: 1,
  },
  title: {
    ...typography.buttonSmall,
    color: colors.surfaceDark,
  },
  subtitle: {
    fontSize: 12,
    color: colors.surfaceDark,
    opacity: 0.8,
  },
});
