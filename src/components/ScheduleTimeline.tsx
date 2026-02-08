import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {colors, spacing, typography, borderRadius} from '../theme/theme';
import type {Appointment} from '../types';
import {formatTime12h} from '../utils/timeUtils';

interface ScheduleTimelineProps {
  appointments: Appointment[];
}

export function ScheduleTimeline({appointments}: ScheduleTimelineProps) {
  if (appointments.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No appointments yet</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {appointments.map((appt, index) => (
        <View key={appt.id} style={styles.row}>
          <View style={styles.timeline}>
            <View style={[styles.dot, {backgroundColor: appt.color}]} />
            {index < appointments.length - 1 && <View style={styles.line} />}
          </View>
          <View style={[styles.card, {borderLeftColor: appt.color}]}>
            <Text style={styles.title}>{appt.title}</Text>
            <Text style={styles.time}>
              {formatTime12h(appt.startTime)} - {formatTime12h(appt.endTime)}
            </Text>
            {appt.bufferBefore > 0 && (
              <Text style={styles.buffer}>
                {appt.bufferBefore}min buffer before
              </Text>
            )}
            {appt.isRecurring && (
              <Text style={styles.recurring}>Recurring</Text>
            )}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.sm,
  },
  empty: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    ...typography.body,
    color: colors.textMuted,
  },
  row: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  timeline: {
    width: 24,
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 6,
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: colors.glassBorder,
    marginTop: 4,
  },
  card: {
    flex: 1,
    backgroundColor: colors.glassBackground,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderLeftWidth: 3,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  title: {
    ...typography.h3,
  },
  time: {
    ...typography.caption,
    marginTop: 2,
  },
  buffer: {
    ...typography.caption,
    color: colors.warningAmber,
    marginTop: 2,
  },
  recurring: {
    ...typography.caption,
    color: colors.teal,
    marginTop: 2,
  },
});
