import React from 'react';
import {StyleSheet, Text, View, TouchableOpacity, ScrollView} from 'react-native';
import Animated, {FadeInDown, FadeInUp} from 'react-native-reanimated';
import {colors, spacing, typography, borderRadius} from '../theme/theme';
import {useAppStore} from '../store/useAppStore';
import {GlassCard} from '../components/GlassCard';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {RootStackParamList} from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Upgrade'>;

const FEATURES = [
  {icon: '🧠', title: 'Smart Scheduling', desc: 'Auto-schedule tasks around your appointments'},
  {icon: '🎯', title: 'Check-in System', desc: 'Stay on track with periodic nudges'},
  {icon: '📋', title: 'Task Breakdown', desc: 'Break big tasks into small, doable steps'},
  {icon: '🔥', title: 'Streaks & XP', desc: 'Gamified progress tracking'},
  {icon: '🏆', title: 'Achievements', desc: 'Unlock badges as you build habits'},
  {icon: '📊', title: 'Progress History', desc: 'Track your growth over time'},
];

export function UpgradeScreen({navigation}: Props) {
  const setPurchased = useAppStore((s) => s.setPurchased);
  const subscription = useAppStore((s) => s.subscription);

  const handlePurchase = async () => {
    // TODO: Integrate react-native-iap for real purchases
    // For now, simulate purchase
    setPurchased('com.focusdose.monthly');
    navigation.goBack();
  };

  const daysLeft = subscription.trialEndDate
    ? Math.max(
        0,
        Math.ceil(
          (new Date(subscription.trialEndDate).getTime() - Date.now()) /
            (1000 * 60 * 60 * 24),
        ),
      )
    : 0;

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.closeButton} onPress={() => navigation.goBack()}>
        <Text style={styles.closeText}>×</Text>
      </TouchableOpacity>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Animated.View entering={FadeInDown.duration(500)}>
          <Text style={styles.emoji}>✨</Text>
          <Text style={styles.title}>FocusDose Premium</Text>
          <Text style={styles.subtitle}>
            Your brain works differently — your tools should too.
          </Text>
        </Animated.View>

        {/* Features */}
        {FEATURES.map((feature, index) => (
          <Animated.View
            key={feature.title}
            entering={FadeInDown.duration(400).delay(200 + index * 80)}>
            <GlassCard style={styles.featureCard}>
              <Text style={styles.featureIcon}>{feature.icon}</Text>
              <View style={styles.featureInfo}>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDesc}>{feature.desc}</Text>
              </View>
            </GlassCard>
          </Animated.View>
        ))}

        {/* Pricing */}
        <Animated.View entering={FadeInUp.duration(500).delay(800)}>
          <View style={styles.pricingCard}>
            <Text style={styles.pricingTitle}>Monthly Plan</Text>
            <Text style={styles.price}>$4.99</Text>
            <Text style={styles.pricePeriod}>per month</Text>

            {daysLeft > 0 && (
              <Text style={styles.trialNote}>
                {daysLeft} days left in your free trial
              </Text>
            )}

            <TouchableOpacity style={styles.subscribeButton} onPress={handlePurchase}>
              <Text style={styles.subscribeText}>
                {subscription.isTrialActive ? 'Subscribe Now' : 'Start 7-Day Free Trial'}
              </Text>
            </TouchableOpacity>

            <Text style={styles.legalText}>
              Cancel anytime. Subscription auto-renews monthly.
            </Text>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surfaceDark,
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceMid,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: colors.textPrimary,
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 26,
  },
  scrollContent: {
    padding: spacing.xl,
    paddingTop: 80,
    paddingBottom: 40,
  },
  emoji: {
    fontSize: 56,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h1,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    padding: spacing.md,
  },
  featureIcon: {
    fontSize: 28,
    marginRight: spacing.md,
  },
  featureInfo: {
    flex: 1,
  },
  featureTitle: {
    ...typography.h3,
  },
  featureDesc: {
    ...typography.caption,
    marginTop: 2,
  },
  pricingCard: {
    backgroundColor: colors.calmBlue,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  pricingTitle: {
    ...typography.body,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: spacing.sm,
  },
  price: {
    fontSize: 48,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  pricePeriod: {
    ...typography.body,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: spacing.md,
  },
  trialNote: {
    ...typography.bodySmall,
    color: colors.warningAmber,
    marginBottom: spacing.md,
  },
  subscribeButton: {
    backgroundColor: colors.textPrimary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.md,
    width: '100%',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  subscribeText: {
    ...typography.button,
    color: colors.calmBlue,
  },
  legalText: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
    fontSize: 11,
  },
});
