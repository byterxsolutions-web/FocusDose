import React from 'react';
import {StyleSheet, Text, View, TouchableOpacity} from 'react-native';
import {colors, spacing, typography, borderRadius} from '../theme/theme';
import type {ScheduledTask} from '../types';
import {formatTime12h, formatDuration} from '../utils/timeUtils';

interface TaskCardProps {
  task: ScheduledTask;
  onBegin: () => void;
  onSkip: () => void;
  onPress: () => void;
  isCurrentTask: boolean;
}

export function TaskCard({task, onBegin, onSkip, onPress, isCurrentTask}: TaskCardProps) {
  const statusColor = {
    pending: colors.textMuted,
    active: colors.calmBlue,
    completed: colors.successGreen,
    skipped: colors.textMuted,
  }[task.status];

  const bgColor = {
    pending: colors.glassBackground,
    active: colors.cardActive,
    completed: colors.cardCompleted,
    skipped: colors.cardSkipped,
  }[task.status];

  const progress = task.subSteps.length > 0
    ? task.completedSteps.length / task.subSteps.length
    : 0;

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {backgroundColor: bgColor},
        isCurrentTask && styles.currentCard,
      ]}
      onPress={onPress}
      activeOpacity={0.7}>
      <View style={styles.header}>
        <Text style={styles.icon}>{task.icon}</Text>
        <View style={styles.info}>
          <Text style={[styles.name, task.status === 'completed' && styles.completed]}>
            {task.name}
          </Text>
          <Text style={styles.time}>
            {formatTime12h(task.startTime)} - {formatTime12h(task.endTime)} ({formatDuration(task.duration)})
          </Text>
        </View>
        {task.status === 'completed' && <Text style={styles.checkmark}>✓</Text>}
        {task.status === 'skipped' && <Text style={styles.skipMark}>—</Text>}
        {task.xpEarned > 0 && (
          <View style={styles.xpBadge}>
            <Text style={styles.xpText}>+{task.xpEarned} XP</Text>
          </View>
        )}
      </View>

      {task.status === 'active' && task.subSteps.length > 0 && (
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, {width: `${progress * 100}%`}]} />
        </View>
      )}

      {task.status === 'pending' && isCurrentTask && (
        <View style={styles.actions}>
          <TouchableOpacity style={styles.beginButton} onPress={onBegin}>
            <Text style={styles.beginText}>Begin Task</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.skipButton} onPress={onSkip}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.glassBorder,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  currentCard: {
    borderColor: colors.calmBlue,
    borderWidth: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 28,
    marginRight: spacing.md,
  },
  info: {
    flex: 1,
  },
  name: {
    ...typography.h3,
  },
  completed: {
    textDecorationLine: 'line-through',
    color: colors.textMuted,
  },
  time: {
    ...typography.caption,
    marginTop: 2,
  },
  checkmark: {
    fontSize: 24,
    color: colors.successGreen,
    fontWeight: '700',
  },
  skipMark: {
    fontSize: 24,
    color: colors.textMuted,
    fontWeight: '700',
  },
  xpBadge: {
    backgroundColor: colors.teal,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
    marginLeft: spacing.sm,
  },
  xpText: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 11,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 2,
    marginTop: spacing.sm,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.calmBlue,
    borderRadius: 2,
  },
  actions: {
    flexDirection: 'row',
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  beginButton: {
    flex: 1,
    backgroundColor: colors.calmBlue,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
  },
  beginText: {
    ...typography.buttonSmall,
    color: colors.textPrimary,
  },
  skipButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.textMuted,
    alignItems: 'center',
  },
  skipText: {
    ...typography.buttonSmall,
    color: colors.textMuted,
  },
});
