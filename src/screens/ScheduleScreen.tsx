import React, {useState} from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
} from 'react-native';
import Animated, {FadeInDown} from 'react-native-reanimated';
import {colors, spacing, typography, borderRadius} from '../theme/theme';
import {useAppStore} from '../store/useAppStore';
import {GlassCard} from '../components/GlassCard';
import {ScheduleTimeline} from '../components/ScheduleTimeline';
import {formatTime12h, getDayOfWeek} from '../utils/timeUtils';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const APPT_COLORS = ['#EF5350', '#AB47BC', '#42A5F5', '#26A69A', '#FFA726', '#EC407A'];

const TIME_PRESETS = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
  '17:00', '17:30', '18:00', '18:30', '19:00', '19:30',
  '20:00', '20:30', '21:00',
];

export function ScheduleScreen() {
  const appointments = useAppStore((s) => s.appointments);
  const addAppointment = useAppStore((s) => s.addAppointment);
  const removeAppointment = useAppStore((s) => s.removeAppointment);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newStart, setNewStart] = useState('09:00');
  const [newEnd, setNewEnd] = useState('10:00');
  const [newDays, setNewDays] = useState<number[]>([1, 2, 3, 4, 5]); // Weekdays
  const [newBuffer, setNewBuffer] = useState('15');
  const [newRecurring, setNewRecurring] = useState(true);

  const todayAppts = appointments
    .filter((a) => a.days.includes(getDayOfWeek()))
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const handleAddAppointment = () => {
    if (!newTitle.trim()) return;
    addAppointment({
      title: newTitle.trim(),
      startTime: newStart,
      endTime: newEnd,
      days: newDays,
      bufferBefore: parseInt(newBuffer, 10) || 0,
      isRecurring: newRecurring,
      color: APPT_COLORS[appointments.length % APPT_COLORS.length],
    });
    setNewTitle('');
    setShowAddModal(false);
  };

  const toggleDay = (day: number) => {
    if (newDays.includes(day)) {
      setNewDays(newDays.filter((d) => d !== day));
    } else {
      setNewDays([...newDays, day].sort());
    }
  };

  return (
    <View style={styles.container}>
      {/* Add Appointment Modal */}
      <Modal visible={showAddModal} transparent animationType="slide" statusBarTranslucent>
        <View style={styles.modalOverlay}>
          <ScrollView style={styles.modalScroll}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Add Appointment</Text>

              <Text style={styles.inputLabel}>Title</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Therapy, Work meeting"
                placeholderTextColor={colors.textMuted}
                value={newTitle}
                onChangeText={setNewTitle}
              />

              <Text style={styles.inputLabel}>Start Time</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.timeRow}>
                  {TIME_PRESETS.map((t) => (
                    <TouchableOpacity
                      key={`start-${t}`}
                      style={[styles.timeChip, newStart === t && styles.timeChipSelected]}
                      onPress={() => setNewStart(t)}>
                      <Text
                        style={[
                          styles.timeChipText,
                          newStart === t && styles.timeChipTextSelected,
                        ]}>
                        {formatTime12h(t)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>

              <Text style={styles.inputLabel}>End Time</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.timeRow}>
                  {TIME_PRESETS.map((t) => (
                    <TouchableOpacity
                      key={`end-${t}`}
                      style={[styles.timeChip, newEnd === t && styles.timeChipSelected]}
                      onPress={() => setNewEnd(t)}>
                      <Text
                        style={[
                          styles.timeChipText,
                          newEnd === t && styles.timeChipTextSelected,
                        ]}>
                        {formatTime12h(t)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>

              <Text style={styles.inputLabel}>Days</Text>
              <View style={styles.daysRow}>
                {DAY_NAMES.map((name, idx) => (
                  <TouchableOpacity
                    key={idx}
                    style={[styles.dayChip, newDays.includes(idx) && styles.dayChipSelected]}
                    onPress={() => toggleDay(idx)}>
                    <Text
                      style={[
                        styles.dayChipText,
                        newDays.includes(idx) && styles.dayChipTextSelected,
                      ]}>
                      {name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>Buffer before (minutes)</Text>
              <TextInput
                style={styles.input}
                placeholder="15"
                placeholderTextColor={colors.textMuted}
                value={newBuffer}
                onChangeText={setNewBuffer}
                keyboardType="number-pad"
              />

              <View style={styles.recurringRow}>
                <Text style={styles.inputLabel}>Recurring weekly</Text>
                <TouchableOpacity
                  style={[styles.toggle, newRecurring && styles.toggleActive]}
                  onPress={() => setNewRecurring(!newRecurring)}>
                  <Text style={styles.toggleText}>
                    {newRecurring ? 'Yes' : 'No'}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setShowAddModal(false)}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.addButton, !newTitle.trim() && styles.addDisabled]}
                  onPress={handleAddAppointment}
                  disabled={!newTitle.trim()}>
                  <Text style={styles.addText}>Add</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Schedule</Text>
        <Text style={styles.subtitle}>
          Appointments are fixed anchors — tasks schedule around them
        </Text>

        {/* Add button */}
        <TouchableOpacity
          style={styles.addApptButton}
          onPress={() => setShowAddModal(true)}>
          <Text style={styles.addApptText}>+ Add Appointment</Text>
        </TouchableOpacity>

        {/* Today's appointments */}
        <Animated.View entering={FadeInDown.duration(400)}>
          <Text style={styles.sectionTitle}>
            Today ({DAY_NAMES[getDayOfWeek()]})
          </Text>
          <ScheduleTimeline appointments={todayAppts} />
        </Animated.View>

        {/* All appointments */}
        <Text style={styles.sectionTitle}>All Appointments</Text>
        {appointments.length === 0 ? (
          <GlassCard style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              No appointments yet. Add your fixed commitments like work, therapy, or classes.
            </Text>
          </GlassCard>
        ) : (
          appointments.map((appt) => (
            <GlassCard key={appt.id} style={styles.apptCard}>
              <View style={styles.apptHeader}>
                <View style={[styles.colorDot, {backgroundColor: appt.color}]} />
                <Text style={styles.apptTitle}>{appt.title}</Text>
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => removeAppointment(appt.id)}>
                  <Text style={styles.removeText}>×</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.apptTime}>
                {formatTime12h(appt.startTime)} - {formatTime12h(appt.endTime)}
              </Text>
              <Text style={styles.apptDays}>
                {appt.days.map((d) => DAY_NAMES[d]).join(', ')}
              </Text>
            </GlassCard>
          ))
        )}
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
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.h2,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  addApptButton: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.teal,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  addApptText: {
    ...typography.button,
    color: colors.teal,
  },
  emptyCard: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  apptCard: {
    marginBottom: spacing.sm,
  },
  apptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: spacing.sm,
  },
  apptTitle: {
    ...typography.h3,
    flex: 1,
  },
  removeButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.errorRed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeText: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 20,
  },
  apptTime: {
    ...typography.body,
    color: colors.textSecondary,
  },
  apptDays: {
    ...typography.caption,
    marginTop: 2,
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalScroll: {
    marginTop: 100,
  },
  modalContent: {
    backgroundColor: colors.surfaceLight,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    padding: spacing.xl,
  },
  modalTitle: {
    ...typography.h2,
    marginBottom: spacing.lg,
  },
  inputLabel: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    marginTop: spacing.md,
  },
  input: {
    backgroundColor: colors.surfaceMid,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    ...typography.body,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  timeRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
  },
  timeChip: {
    backgroundColor: colors.surfaceMid,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  timeChipSelected: {
    backgroundColor: colors.calmBlue,
    borderColor: colors.calmBlueLight,
  },
  timeChipText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 12,
  },
  timeChipTextSelected: {
    color: colors.textPrimary,
  },
  daysRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  dayChip: {
    backgroundColor: colors.surfaceMid,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  dayChipSelected: {
    backgroundColor: colors.calmBlue,
    borderColor: colors.calmBlueLight,
  },
  dayChipText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  dayChipTextSelected: {
    color: colors.textPrimary,
  },
  recurringRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  toggle: {
    backgroundColor: colors.surfaceMid,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  toggleActive: {
    backgroundColor: colors.teal,
    borderColor: colors.tealLight,
  },
  toggleText: {
    ...typography.buttonSmall,
    color: colors.textPrimary,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.textMuted,
    alignItems: 'center',
  },
  cancelText: {
    ...typography.button,
    color: colors.textMuted,
  },
  addButton: {
    flex: 1,
    backgroundColor: colors.teal,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  addDisabled: {
    opacity: 0.4,
  },
  addText: {
    ...typography.button,
    color: colors.textPrimary,
  },
});
