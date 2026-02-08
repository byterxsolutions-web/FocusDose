import React, {useState} from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import Animated, {FadeInDown} from 'react-native-reanimated';
import {colors, spacing, typography, borderRadius} from '../theme/theme';
import {useAppStore} from '../store/useAppStore';
import {GlassCard} from '../components/GlassCard';
import {achievementDefs} from '../data/achievements';
import {getXPForNextLevel} from '../data/achievements';
import type {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import type {TabParamList} from '../navigation/AppNavigator';

type Props = BottomTabScreenProps<TabParamList, 'Profile'>;

const WAKE_OPTIONS = ['06:00', '06:30', '07:00', '07:30', '08:00', '08:30', '09:00'];
const BED_OPTIONS = ['21:00', '21:30', '22:00', '22:30', '23:00', '23:30', '00:00'];
const BREAK_OPTIONS = [5, 10, 15, 20];
const CHECKIN_OPTIONS = [15, 20, 30, 45];

function formatTimeDisplay(t: string): string {
  const [h, m] = t.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${m.toString().padStart(2, '0')} ${period}`;
}

export function ProfileScreen({navigation}: Props) {
  const preferences = useAppStore((s) => s.preferences);
  const updatePreferences = useAppStore((s) => s.updatePreferences);
  const gamification = useAppStore((s) => s.gamification);
  const subscription = useAppStore((s) => s.subscription);
  const isSubscriptionActive = useAppStore((s) => s.isSubscriptionActive);

  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState(preferences.name);

  const unlockedIds = gamification.achievements.map((a) => a.id);
  const xpInfo = getXPForNextLevel(gamification.xp);

  const subActive = isSubscriptionActive();
  let subStatusText = 'No active subscription';
  if (subscription.isPurchased) {
    subStatusText = 'Premium (Subscribed)';
  } else if (subscription.isTrialActive && subscription.trialEndDate) {
    const daysLeft = Math.max(
      0,
      Math.ceil(
        (new Date(subscription.trialEndDate).getTime() - Date.now()) /
          (1000 * 60 * 60 * 24),
      ),
    );
    subStatusText = `Free Trial (${daysLeft} days left)`;
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Profile</Text>

        {/* Stats Card */}
        <Animated.View entering={FadeInDown.duration(400)}>
          <GlassCard style={styles.statsCard}>
            <View style={styles.statRow}>
              <View style={styles.stat}>
                <Text style={styles.statValue}>{gamification.level}</Text>
                <Text style={styles.statLabel}>Level</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statValue}>{gamification.xp}</Text>
                <Text style={styles.statLabel}>Total XP</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statValue}>{gamification.currentStreak}</Text>
                <Text style={styles.statLabel}>Streak</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statValue}>{gamification.totalTasksCompleted}</Text>
                <Text style={styles.statLabel}>Tasks Done</Text>
              </View>
            </View>
            <View style={styles.xpBar}>
              <View
                style={[
                  styles.xpFill,
                  {width: `${(xpInfo.current / xpInfo.needed) * 100}%`},
                ]}
              />
            </View>
            <Text style={styles.xpLabel}>
              {xpInfo.current}/{xpInfo.needed} XP to Level {gamification.level + 1}
            </Text>
          </GlassCard>
        </Animated.View>

        {/* Achievements */}
        <Animated.View entering={FadeInDown.duration(400).delay(100)}>
          <Text style={styles.sectionTitle}>
            Achievements ({unlockedIds.length}/{achievementDefs.length})
          </Text>
          <View style={styles.achievementGrid}>
            {achievementDefs.map((def) => {
              const unlocked = unlockedIds.includes(def.id);
              return (
                <View
                  key={def.id}
                  style={[styles.achievementCard, !unlocked && styles.achievementLocked]}>
                  <Text style={styles.achievementIcon}>
                    {unlocked ? def.icon : '🔒'}
                  </Text>
                  <Text style={[styles.achievementName, !unlocked && styles.lockedText]}>
                    {def.name}
                  </Text>
                  <Text style={[styles.achievementDesc, !unlocked && styles.lockedText]}>
                    {def.description}
                  </Text>
                  {!unlocked && (
                    <Text style={styles.achievementXP}>+{def.xpReward} XP</Text>
                  )}
                </View>
              );
            })}
          </View>
        </Animated.View>

        {/* Settings */}
        <Animated.View entering={FadeInDown.duration(400).delay(200)}>
          <Text style={styles.sectionTitle}>Settings</Text>

          {/* Name */}
          <GlassCard style={styles.settingCard}>
            <Text style={styles.settingLabel}>Name</Text>
            {editingName ? (
              <View style={styles.editRow}>
                <TextInput
                  style={styles.editInput}
                  value={tempName}
                  onChangeText={setTempName}
                  autoFocus
                />
                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={() => {
                    updatePreferences({name: tempName.trim()});
                    setEditingName(false);
                  }}>
                  <Text style={styles.saveText}>Save</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity onPress={() => setEditingName(true)}>
                <Text style={styles.settingValue}>{preferences.name} ✏️</Text>
              </TouchableOpacity>
            )}
          </GlassCard>

          {/* Wake time */}
          <GlassCard style={styles.settingCard}>
            <Text style={styles.settingLabel}>Wake-up Time</Text>
            <View style={styles.optionRow}>
              {WAKE_OPTIONS.map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[
                    styles.miniOption,
                    preferences.wakeTime === t && styles.miniOptionSelected,
                  ]}
                  onPress={() => updatePreferences({wakeTime: t})}>
                  <Text
                    style={[
                      styles.miniOptionText,
                      preferences.wakeTime === t && styles.miniOptionTextSelected,
                    ]}>
                    {formatTimeDisplay(t)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </GlassCard>

          {/* Bed time */}
          <GlassCard style={styles.settingCard}>
            <Text style={styles.settingLabel}>Bedtime</Text>
            <View style={styles.optionRow}>
              {BED_OPTIONS.map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[
                    styles.miniOption,
                    preferences.bedTime === t && styles.miniOptionSelected,
                  ]}
                  onPress={() => updatePreferences({bedTime: t})}>
                  <Text
                    style={[
                      styles.miniOptionText,
                      preferences.bedTime === t && styles.miniOptionTextSelected,
                    ]}>
                    {formatTimeDisplay(t)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </GlassCard>

          {/* Break duration */}
          <GlassCard style={styles.settingCard}>
            <Text style={styles.settingLabel}>Break Duration</Text>
            <View style={styles.optionRow}>
              {BREAK_OPTIONS.map((b) => (
                <TouchableOpacity
                  key={b}
                  style={[
                    styles.miniOption,
                    preferences.breakDuration === b && styles.miniOptionSelected,
                  ]}
                  onPress={() => updatePreferences({breakDuration: b})}>
                  <Text
                    style={[
                      styles.miniOptionText,
                      preferences.breakDuration === b && styles.miniOptionTextSelected,
                    ]}>
                    {b}m
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </GlassCard>

          {/* Check-in interval */}
          <GlassCard style={styles.settingCard}>
            <Text style={styles.settingLabel}>Check-in Interval</Text>
            <View style={styles.optionRow}>
              {CHECKIN_OPTIONS.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[
                    styles.miniOption,
                    preferences.checkInInterval === c && styles.miniOptionSelected,
                  ]}
                  onPress={() => updatePreferences({checkInInterval: c})}>
                  <Text
                    style={[
                      styles.miniOptionText,
                      preferences.checkInInterval === c && styles.miniOptionTextSelected,
                    ]}>
                    {c}m
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </GlassCard>

          {/* Subscription */}
          <GlassCard style={styles.settingCard}>
            <Text style={styles.settingLabel}>Subscription</Text>
            <Text style={[styles.settingValue, subActive && styles.activeText]}>
              {subStatusText}
            </Text>
            {!subscription.isPurchased && (
              <TouchableOpacity
                style={styles.upgradeButton}
                onPress={() =>
                  (navigation as any).getParent()?.navigate('Upgrade')
                }>
                <Text style={styles.upgradeText}>Upgrade to Premium</Text>
              </TouchableOpacity>
            )}
          </GlassCard>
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
  scrollContent: {
    padding: spacing.md,
    paddingTop: 60,
    paddingBottom: 100,
  },
  title: {
    ...typography.h1,
    marginBottom: spacing.lg,
  },
  statsCard: {
    marginBottom: spacing.lg,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: spacing.md,
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    ...typography.h1,
    color: colors.teal,
  },
  statLabel: {
    ...typography.caption,
  },
  xpBar: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: spacing.xs,
  },
  xpFill: {
    height: '100%',
    backgroundColor: colors.teal,
    borderRadius: 3,
  },
  xpLabel: {
    ...typography.caption,
    fontSize: 11,
    textAlign: 'center',
  },
  sectionTitle: {
    ...typography.h2,
    marginBottom: spacing.md,
  },
  achievementGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  achievementCard: {
    backgroundColor: colors.glassBackground,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    width: '48%',
    borderWidth: 1,
    borderColor: colors.glassBorder,
    alignItems: 'center',
  },
  achievementLocked: {
    opacity: 0.5,
  },
  achievementIcon: {
    fontSize: 32,
    marginBottom: spacing.xs,
  },
  achievementName: {
    ...typography.buttonSmall,
    textAlign: 'center',
  },
  achievementDesc: {
    ...typography.caption,
    textAlign: 'center',
    fontSize: 11,
    marginTop: 2,
  },
  lockedText: {
    color: colors.textMuted,
  },
  achievementXP: {
    ...typography.caption,
    color: colors.teal,
    marginTop: spacing.xs,
    fontSize: 11,
  },
  settingCard: {
    marginBottom: spacing.sm,
  },
  settingLabel: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  settingValue: {
    ...typography.body,
  },
  activeText: {
    color: colors.successGreen,
  },
  editRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  editInput: {
    flex: 1,
    backgroundColor: colors.surfaceMid,
    borderRadius: borderRadius.sm,
    padding: spacing.sm,
    ...typography.body,
    color: colors.textPrimary,
  },
  saveButton: {
    backgroundColor: colors.calmBlue,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.sm,
    justifyContent: 'center',
  },
  saveText: {
    ...typography.buttonSmall,
    color: colors.textPrimary,
  },
  optionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  miniOption: {
    backgroundColor: colors.surfaceMid,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  miniOptionSelected: {
    backgroundColor: colors.calmBlue,
    borderColor: colors.calmBlueLight,
  },
  miniOptionText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 12,
  },
  miniOptionTextSelected: {
    color: colors.textPrimary,
  },
  upgradeButton: {
    backgroundColor: colors.teal,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  upgradeText: {
    ...typography.buttonSmall,
    color: colors.textPrimary,
  },
});
