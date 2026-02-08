import React from 'react';
import {StyleSheet, Text, View, TouchableOpacity, ScrollView} from 'react-native';
import {colors, spacing, typography, borderRadius} from '../theme/theme';
import type {SubStep} from '../types';

interface TaskBreakdownProps {
  taskName: string;
  subSteps: SubStep[];
  completedSteps: string[];
  onCompleteStep: (stepId: string) => void;
  onDone: () => void;
  onTakeBreak: () => void;
}

export function TaskBreakdown({
  taskName,
  subSteps,
  completedSteps,
  onCompleteStep,
  onDone,
  onTakeBreak,
}: TaskBreakdownProps) {
  const allDone = completedSteps.length >= subSteps.length;
  const currentIndex = completedSteps.length;
  const currentStep = subSteps[currentIndex];

  if (allDone) {
    return (
      <View style={styles.container}>
        <Text style={styles.doneEmoji}>🎉</Text>
        <Text style={styles.doneTitle}>Nice work!</Text>
        <Text style={styles.doneSubtitle}>You crushed {taskName}</Text>
        <TouchableOpacity style={styles.doneButton} onPress={onDone}>
          <Text style={styles.doneButtonText}>Back to My Day</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.encouragement}>
        {currentIndex === 0 ? "Let's get started" : 'Keep it going'}
      </Text>
      <Text style={styles.taskName}>{taskName}</Text>

      {/* Progress dots */}
      <View style={styles.dotsRow}>
        {subSteps.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              i < currentIndex && styles.dotCompleted,
              i === currentIndex && styles.dotCurrent,
            ]}
          />
        ))}
      </View>

      {/* Current step - big and prominent */}
      <View style={styles.currentStepCard}>
        <Text style={styles.stepNumber}>Step {currentIndex + 1} of {subSteps.length}</Text>
        <Text style={styles.stepLabel}>{currentStep.label}</Text>
      </View>

      {/* Action buttons */}
      <TouchableOpacity
        style={styles.completedButton}
        onPress={() => onCompleteStep(currentStep.id)}>
        <Text style={styles.completedButtonText}>Done with this step</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.breakButton} onPress={onTakeBreak}>
        <Text style={styles.breakButtonText}>Take a break first</Text>
      </TouchableOpacity>

      {/* Completed steps summary */}
      {completedSteps.length > 0 && (
        <View style={styles.completedSection}>
          <Text style={styles.completedLabel}>Completed</Text>
          {subSteps.slice(0, currentIndex).map((step, i) => (
            <View key={step.id} style={styles.completedRow}>
              <Text style={styles.completedCheck}>✓</Text>
              <Text style={styles.completedText}>{step.label}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'center',
  },
  encouragement: {
    ...typography.caption,
    color: colors.teal,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.xs,
  },
  taskName: {
    ...typography.h2,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: spacing.xl,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.surfaceMid,
  },
  dotCompleted: {
    backgroundColor: colors.successGreen,
  },
  dotCurrent: {
    backgroundColor: colors.calmBlue,
    width: 24,
    borderRadius: 5,
  },
  currentStepCard: {
    backgroundColor: colors.cardActive,
    borderWidth: 2,
    borderColor: colors.calmBlue,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  stepNumber: {
    ...typography.caption,
    color: colors.calmBlue,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  stepLabel: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    lineHeight: 28,
  },
  completedButton: {
    backgroundColor: colors.successGreen,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  completedButtonText: {
    ...typography.button,
    color: colors.textPrimary,
  },
  breakButton: {
    backgroundColor: colors.surfaceMid,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.warningAmber,
    marginBottom: spacing.lg,
  },
  breakButtonText: {
    ...typography.button,
    color: colors.warningAmber,
  },
  completedSection: {
    marginTop: spacing.md,
  },
  completedLabel: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  completedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  completedCheck: {
    color: colors.successGreen,
    fontWeight: '700',
    fontSize: 14,
    marginRight: spacing.sm,
  },
  completedText: {
    ...typography.bodySmall,
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },
  // All done state
  doneEmoji: {
    fontSize: 64,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  doneTitle: {
    ...typography.h1,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  doneSubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  doneButton: {
    backgroundColor: colors.teal,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  doneButtonText: {
    ...typography.button,
    color: colors.textPrimary,
  },
});
