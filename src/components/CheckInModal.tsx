import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Modal,
} from 'react-native';
import {colors, spacing, typography, borderRadius} from '../theme/theme';

interface CheckInModalProps {
  visible: boolean;
  taskName: string;
  onYes: () => void;
  onNo: () => void;
}

export function CheckInModal({visible, taskName, onYes, onNo}: CheckInModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.emoji}>🎯</Text>
          <Text style={styles.title}>Check-in Time!</Text>
          <Text style={styles.subtitle}>
            Working on: {taskName}
          </Text>
          <Text style={styles.question}>Are you still on track?</Text>

          <View style={styles.buttons}>
            <TouchableOpacity style={styles.yesButton} onPress={onYes}>
              <Text style={styles.yesText}>Yes, on track!</Text>
              <Text style={styles.xpHint}>+10 XP</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.noButton} onPress={onNo}>
              <Text style={styles.noText}>No, need help</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  modal: {
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  emoji: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h2,
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.teal,
    marginBottom: spacing.md,
  },
  question: {
    ...typography.body,
    marginBottom: spacing.lg,
  },
  buttons: {
    width: '100%',
    gap: spacing.sm,
  },
  yesButton: {
    backgroundColor: colors.successGreen,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  yesText: {
    ...typography.button,
    color: colors.textPrimary,
  },
  xpHint: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  noButton: {
    backgroundColor: colors.surfaceMid,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.warningAmber,
  },
  noText: {
    ...typography.button,
    color: colors.warningAmber,
  },
});
