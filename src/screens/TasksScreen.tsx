import React, {useState} from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Switch,
  TextInput,
  Modal,
} from 'react-native';
import Animated, {FadeInDown} from 'react-native-reanimated';
import {colors, spacing, typography, borderRadius} from '../theme/theme';
import {useAppStore} from '../store/useAppStore';
import {GlassCard} from '../components/GlassCard';
import {categoryLabels, categoryIcons} from '../data/taskTemplates';
import type {TaskCategory} from '../types';
import {formatDuration} from '../utils/timeUtils';

export function TasksScreen() {
  const taskTemplates = useAppStore((s) => s.taskTemplates);
  const toggleTemplate = useAppStore((s) => s.toggleTemplate);
  const clearAllTemplates = useAppStore((s) => s.clearAllTemplates);
  const enableAllTemplates = useAppStore((s) => s.enableAllTemplates);
  const addCustomTemplate = useAppStore((s) => s.addCustomTemplate);
  const removeCustomTemplate = useAppStore((s) => s.removeCustomTemplate);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDuration, setNewDuration] = useState('15');
  const [newCategory, setNewCategory] = useState<TaskCategory>('custom');

  const categories = ['hygiene', 'health', 'household', 'work', 'social', 'custom'] as const;

  const handleAddTask = () => {
    if (!newName.trim()) return;
    addCustomTemplate({
      name: newName.trim(),
      duration: parseInt(newDuration, 10) || 15,
      icon: categoryIcons[newCategory] || '⭐',
      category: newCategory,
      timeOfDay: 'anytime',
      subSteps: [
        {id: 'cs-1', label: 'Get started — just begin'},
        {id: 'cs-2', label: 'Keep going, you\'re doing great'},
        {id: 'cs-3', label: 'Wrap it up — almost done'},
      ],
    });
    setNewName('');
    setNewDuration('15');
    setShowAddModal(false);
  };

  const enabledCount = taskTemplates.filter((t) => t.enabled).length;

  return (
    <View style={styles.container}>
      {/* Add Custom Task Modal */}
      <Modal visible={showAddModal} transparent animationType="slide" statusBarTranslucent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Custom Task</Text>

            <Text style={styles.inputLabel}>Task Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Walk the dog"
              placeholderTextColor={colors.textMuted}
              value={newName}
              onChangeText={setNewName}
            />

            <Text style={styles.inputLabel}>Duration (minutes)</Text>
            <TextInput
              style={styles.input}
              placeholder="15"
              placeholderTextColor={colors.textMuted}
              value={newDuration}
              onChangeText={setNewDuration}
              keyboardType="number-pad"
            />

            <Text style={styles.inputLabel}>Category</Text>
            <View style={styles.categoryRow}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryChip,
                    newCategory === cat && styles.categoryChipSelected,
                  ]}
                  onPress={() => setNewCategory(cat)}>
                  <Text style={styles.categoryChipText}>
                    {categoryIcons[cat]} {categoryLabels[cat]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowAddModal(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.addButton, !newName.trim() && styles.addDisabled]}
                onPress={handleAddTask}
                disabled={!newName.trim()}>
                <Text style={styles.addText}>Add Task</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Task Library</Text>
        <Text style={styles.subtitle}>
          {enabledCount} tasks enabled for daily scheduling
        </Text>

        {/* Action buttons */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.addCustomButton}
            onPress={() => setShowAddModal(true)}>
            <Text style={styles.addCustomText}>+ Add Custom Task</Text>
          </TouchableOpacity>
          <View style={styles.bulkButtons}>
            <TouchableOpacity
              style={styles.bulkButton}
              onPress={enableAllTemplates}>
              <Text style={styles.bulkButtonText}>Select All</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.bulkButton, styles.clearButton]}
              onPress={clearAllTemplates}>
              <Text style={styles.clearButtonText}>Clear All</Text>
            </TouchableOpacity>
          </View>
        </View>

        {categories.map((category) => {
          const tasks = taskTemplates.filter((t) => t.category === category);
          if (tasks.length === 0) return null;

          return (
            <Animated.View
              key={category}
              entering={FadeInDown.duration(300)}>
              <Text style={styles.categoryTitle}>
                {categoryIcons[category]} {categoryLabels[category]}
              </Text>
              {tasks.map((task) => (
                <GlassCard key={task.id} style={styles.taskRow}>
                  <View style={styles.taskInfo}>
                    <Text style={styles.taskIcon}>{task.icon}</Text>
                    <View style={styles.taskDetails}>
                      <Text style={styles.taskName}>{task.name}</Text>
                      <Text style={styles.taskDuration}>
                        {formatDuration(task.duration)} · {task.subSteps.length} steps
                      </Text>
                    </View>
                  </View>
                  <View style={styles.taskActions}>
                    {task.isCustom && (
                      <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={() => removeCustomTemplate(task.id)}>
                        <Text style={styles.deleteText}>×</Text>
                      </TouchableOpacity>
                    )}
                    <Switch
                      value={task.enabled}
                      onValueChange={() => toggleTemplate(task.id)}
                      trackColor={{false: colors.surfaceMid, true: colors.teal}}
                      thumbColor={task.enabled ? colors.textPrimary : colors.textMuted}
                    />
                  </View>
                </GlassCard>
              ))}
            </Animated.View>
          );
        })}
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
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  actionRow: {
    marginBottom: spacing.lg,
  },
  addCustomButton: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.calmBlue,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  addCustomText: {
    ...typography.button,
    color: colors.calmBlue,
  },
  bulkButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  bulkButton: {
    flex: 1,
    backgroundColor: colors.surfaceMid,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.teal,
  },
  bulkButtonText: {
    ...typography.buttonSmall,
    color: colors.teal,
  },
  clearButton: {
    borderColor: colors.errorRed,
  },
  clearButtonText: {
    ...typography.buttonSmall,
    color: colors.errorRed,
  },
  categoryTitle: {
    ...typography.h2,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  taskRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
    padding: spacing.md,
  },
  taskInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  taskIcon: {
    fontSize: 24,
    marginRight: spacing.md,
  },
  taskDetails: {
    flex: 1,
  },
  taskName: {
    ...typography.body,
  },
  taskDuration: {
    ...typography.caption,
    marginTop: 2,
  },
  taskActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  deleteButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.errorRed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteText: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 20,
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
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
  },
  input: {
    backgroundColor: colors.surfaceMid,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    ...typography.body,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    marginBottom: spacing.md,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  categoryChip: {
    backgroundColor: colors.surfaceMid,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  categoryChipSelected: {
    backgroundColor: colors.calmBlue,
    borderColor: colors.calmBlueLight,
  },
  categoryChipText: {
    ...typography.caption,
    color: colors.textPrimary,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: spacing.md,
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
    backgroundColor: colors.calmBlue,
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
