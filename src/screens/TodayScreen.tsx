import React, {useState, useEffect, useCallback} from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import Animated, {FadeInDown} from 'react-native-reanimated';
import {colors, spacing, typography, borderRadius} from '../theme/theme';
import {useAppStore} from '../store/useAppStore';
import {TaskCard} from '../components/TaskCard';
import {TaskBreakdown} from '../components/TaskBreakdown';
import {CheckInModal} from '../components/CheckInModal';
import {SwipeableRow} from '../components/SwipeableRow';
import {GlassCard} from '../components/GlassCard';
import {SubscriptionPrompt} from '../components/SubscriptionPrompt';
import {buildDailySchedule} from '../utils/scheduler';
import {getCurrentTimeStr, getTodayDateStr, formatTime12h} from '../utils/timeUtils';
import {getLevel, getXPForNextLevel} from '../data/achievements';
import type {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import type {TabParamList} from '../navigation/AppNavigator';

type Props = BottomTabScreenProps<TabParamList, 'Today'>;

export function TodayScreen({navigation}: Props) {
  const preferences = useAppStore((s) => s.preferences);
  const taskTemplates = useAppStore((s) => s.taskTemplates);
  const appointments = useAppStore((s) => s.appointments);
  const scheduledTasks = useAppStore((s) => s.scheduledTasks);
  const setScheduledTasks = useAppStore((s) => s.setScheduledTasks);
  const beginTask = useAppStore((s) => s.beginTask);
  const skipTask = useAppStore((s) => s.skipTask);
  const dismissTask = useAppStore((s) => s.dismissTask);
  const completeSubStep = useAppStore((s) => s.completeSubStep);
  const addCheckIn = useAppStore((s) => s.addCheckIn);
  const gamification = useAppStore((s) => s.gamification);

  const [showBreakdown, setShowBreakdown] = useState<string | null>(null);
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(getCurrentTimeStr());

  const today = getTodayDateStr();
  const todayTasks = scheduledTasks.filter((t) => t.date === today);
  const activeTask = todayTasks.find((t) => t.status === 'active');
  const nextPendingTask = todayTasks.find((t) => t.status === 'pending');
  const completedCount = todayTasks.filter((t) => t.status === 'completed').length;

  // Update current time every minute
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(getCurrentTimeStr()), 60000);
    return () => clearInterval(interval);
  }, []);

  // Auto-generate schedule if none exists for today
  useEffect(() => {
    const hasTodaySchedule = scheduledTasks.some((t) => t.date === today);
    if (!hasTodaySchedule && taskTemplates.some((t) => t.enabled)) {
      const schedule = buildDailySchedule(
        taskTemplates,
        appointments,
        preferences.wakeTime,
        preferences.bedTime,
        preferences.breakDuration,
      );
      setScheduledTasks([
        ...scheduledTasks.filter((t) => t.date !== today),
        ...schedule,
      ]);
    }
  }, [today]);

  // Check-in timer for active tasks
  useEffect(() => {
    if (!activeTask) return;

    const timer = setTimeout(() => {
      setActiveTaskId(activeTask.id);
      setShowCheckIn(true);
    }, preferences.checkInInterval * 60 * 1000);

    return () => clearTimeout(timer);
  }, [activeTask?.id, preferences.checkInInterval]);

  const handleBeginTask = useCallback((id: string) => {
    beginTask(id);
    setShowBreakdown(id);
  }, [beginTask]);

  const handleCheckInYes = useCallback(() => {
    if (activeTaskId) addCheckIn(activeTaskId, true);
    setShowCheckIn(false);
  }, [activeTaskId, addCheckIn]);

  const handleCheckInNo = useCallback(() => {
    if (activeTaskId) {
      addCheckIn(activeTaskId, false);
      setShowBreakdown(activeTaskId);
    }
    setShowCheckIn(false);
  }, [activeTaskId, addCheckIn]);

  const handleRefresh = useCallback(() => {
    const schedule = buildDailySchedule(
      taskTemplates,
      appointments,
      preferences.wakeTime,
      preferences.bedTime,
      preferences.breakDuration,
    );
    setScheduledTasks([
      ...scheduledTasks.filter((t) => t.date !== today),
      ...schedule,
    ]);
  }, [taskTemplates, appointments, preferences, today]);

  const xpInfo = getXPForNextLevel(gamification.xp);
  const progressPercent = (xpInfo.current / xpInfo.needed) * 100;

  // If viewing task breakdown
  const breakdownTask = showBreakdown
    ? todayTasks.find((t) => t.id === showBreakdown)
    : null;

  if (breakdownTask) {
    return (
      <View style={styles.container}>
        <View style={styles.breakdownHeader}>
          <TouchableOpacity onPress={() => setShowBreakdown(null)}>
            <Text style={styles.backArrow}>← Back</Text>
          </TouchableOpacity>
        </View>
        <TaskBreakdown
          taskName={breakdownTask.name}
          subSteps={breakdownTask.subSteps}
          completedSteps={breakdownTask.completedSteps}
          onCompleteStep={(stepId) => completeSubStep(breakdownTask.id, stepId)}
          onDone={() => setShowBreakdown(null)}
          onTakeBreak={() => setShowBreakdown(null)}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CheckInModal
        visible={showCheckIn}
        taskName={activeTask?.name || ''}
        onYes={handleCheckInYes}
        onNo={handleCheckInNo}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={handleRefresh}
            tintColor={colors.calmBlue}
          />
        }>
        {/* Header */}
        <Animated.View entering={FadeInDown.duration(400)}>
          <Text style={styles.greeting}>
            Hey {preferences.name || 'there'}! 👋
          </Text>
          <Text style={styles.dateText}>
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </Text>
        </Animated.View>

        {/* XP / Level Card */}
        <Animated.View entering={FadeInDown.duration(400).delay(100)}>
          <GlassCard style={styles.xpCard}>
            <View style={styles.xpHeader}>
              <View>
                <Text style={styles.levelText}>Level {gamification.level}</Text>
                <Text style={styles.xpText}>{gamification.xp} XP</Text>
              </View>
              <View style={styles.streakWrap}>
                <Text style={styles.streakEmoji}>🔥</Text>
                <Text style={styles.streakText}>{gamification.currentStreak}</Text>
              </View>
            </View>
            <View style={styles.xpBar}>
              <View style={[styles.xpFill, {width: `${progressPercent}%`}]} />
            </View>
            <Text style={styles.xpNeeded}>
              {xpInfo.current}/{xpInfo.needed} XP to Level {gamification.level + 1}
            </Text>
          </GlassCard>
        </Animated.View>

        {/* Subscription prompt */}
        <SubscriptionPrompt
          onUpgrade={() =>
            (navigation as any).getParent()?.navigate('Upgrade')
          }
        />

        {/* Today's progress */}
        <Animated.View entering={FadeInDown.duration(400).delay(200)}>
          <GlassCard style={styles.progressCard}>
            <View style={styles.progressRow}>
              <Text style={styles.progressLabel}>Today's Progress</Text>
              <Text style={styles.progressValue}>
                {completedCount}/{todayTasks.length} tasks
              </Text>
            </View>
            <View style={styles.taskProgressBar}>
              <View
                style={[
                  styles.taskProgressFill,
                  {
                    width: todayTasks.length > 0
                      ? `${(completedCount / todayTasks.length) * 100}%`
                      : '0%',
                  },
                ]}
              />
            </View>
          </GlassCard>
        </Animated.View>

        {/* Current time indicator */}
        <Text style={styles.currentTimeLabel}>
          Current time: {formatTime12h(currentTime)}
        </Text>

        {/* Task list */}
        {todayTasks.length === 0 ? (
          <GlassCard style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>📋</Text>
            <Text style={styles.emptyText}>
              No tasks scheduled yet. Enable some tasks in the Tasks tab!
            </Text>
          </GlassCard>
        ) : (
          todayTasks.map((task, index) => (
            <Animated.View
              key={task.id}
              entering={FadeInDown.duration(300).delay(300 + index * 50)}>
              <SwipeableRow onSwipe={() => dismissTask(task.id)}>
                <TaskCard
                  task={task}
                  onBegin={() => handleBeginTask(task.id)}
                  onSkip={() => skipTask(task.id)}
                  onPress={() => {
                    if (task.status === 'active') setShowBreakdown(task.id);
                  }}
                  isCurrentTask={
                    task.id === activeTask?.id || task.id === nextPendingTask?.id
                  }
                />
              </SwipeableRow>
            </Animated.View>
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
  breakdownHeader: {
    paddingTop: 60,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  backArrow: {
    ...typography.h3,
    color: colors.calmBlue,
  },
  greeting: {
    ...typography.h1,
    marginBottom: spacing.xs,
  },
  dateText: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  xpCard: {
    marginBottom: spacing.md,
  },
  xpHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  levelText: {
    ...typography.h2,
    color: colors.teal,
  },
  xpText: {
    ...typography.caption,
  },
  streakWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceMid,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  streakEmoji: {
    fontSize: 18,
    marginRight: spacing.xs,
  },
  streakText: {
    ...typography.h3,
    color: colors.warningAmber,
  },
  xpBar: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: spacing.xs,
  },
  xpFill: {
    height: '100%',
    backgroundColor: colors.teal,
    borderRadius: 4,
  },
  xpNeeded: {
    ...typography.caption,
    fontSize: 11,
  },
  progressCard: {
    marginBottom: spacing.md,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  progressLabel: {
    ...typography.h3,
  },
  progressValue: {
    ...typography.body,
    color: colors.teal,
  },
  taskProgressBar: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  taskProgressFill: {
    height: '100%',
    backgroundColor: colors.successGreen,
    borderRadius: 3,
  },
  currentTimeLabel: {
    ...typography.caption,
    color: colors.teal,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  emptyCard: {
    alignItems: 'center',
    padding: spacing.xl,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
