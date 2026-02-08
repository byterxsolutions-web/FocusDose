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
}

export function TaskBreakdown({
  taskName,
  subSteps,
  completedSteps,
  onCompleteStep,
  onDone,
}: TaskBreakdownProps) {
  const allDone = completedSteps.length >= subSteps.length;
  const currentIndex = completedSteps.length;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Breaking it down</Text>
      <Text style={styles.taskName}>{taskName}</Text>
      <Text style={styles.progress}>
        {completedSteps.length} of {subSteps.length} steps done
      </Text>

      <ScrollView style={styles.stepsList}>
        {subSteps.map((step, index) => {
          const isCompleted = completedSteps.includes(step.id);
          const isCurrent = index === currentIndex;

          return (
            <TouchableOpacity
              key={step.id}
              style={[
                styles.stepRow,
                isCompleted && styles.stepCompleted,
                isCurrent && styles.stepCurrent,
              ]}
              onPress={() => !isCompleted && onCompleteStep(step.id)}
              disabled={isCompleted || index > currentIndex}>
              <View style={[styles.stepCircle, isCompleted && styles.circleCompleted]}>
                {isCompleted ? (
                  <Text style={styles.checkText}>✓</Text>
                ) : (
                  <Text style={styles.stepNumber}>{index + 1}</Text>
                )}
              </View>
              <Text
                style={[
                  styles.stepLabel,
                  isCompleted && styles.labelCompleted,
                  isCurrent && styles.labelCurrent,
                ]}>
                {step.label}
              </Text>
              {isCurrent && (
                <View style={styles.currentBadge}>
                  <Text style={styles.currentText}>NOW</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {allDone && (
        <TouchableOpacity style={styles.doneButton} onPress={onDone}>
          <Text style={styles.doneText}>Task Complete! 🎉</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.md,
  },
  title: {
    ...typography.h2,
    color: colors.teal,
    marginBottom: spacing.xs,
  },
  taskName: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  progress: {
    ...typography.caption,
    marginBottom: spacing.md,
  },
  stepsList: {
    flex: 1,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.xs,
  },
  stepCompleted: {
    backgroundColor: colors.cardCompleted,
  },
  stepCurrent: {
    backgroundColor: colors.cardActive,
    borderWidth: 1,
    borderColor: colors.calmBlue,
  },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfaceMid,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    borderWidth: 2,
    borderColor: colors.textMuted,
  },
  circleCompleted: {
    backgroundColor: colors.successGreen,
    borderColor: colors.successGreen,
  },
  checkText: {
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 16,
  },
  stepNumber: {
    color: colors.textSecondary,
    fontWeight: '600',
    fontSize: 14,
  },
  stepLabel: {
    ...typography.body,
    flex: 1,
    color: colors.textSecondary,
  },
  labelCompleted: {
    textDecorationLine: 'line-through',
    color: colors.textMuted,
  },
  labelCurrent: {
    color: colors.textPrimary,
    fontWeight: '600',
  },
  currentBadge: {
    backgroundColor: colors.calmBlue,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  currentText: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 10,
  },
  doneButton: {
    backgroundColor: colors.successGreen,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  doneText: {
    ...typography.button,
    color: colors.textPrimary,
  },
});
