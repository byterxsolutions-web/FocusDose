import {useEffect} from 'react';
import {
  setupNotificationChannels,
  requestNotificationPermission,
  scheduleTaskReminder,
  scheduleTaskStart,
  setupForegroundHandler,
} from '../services/notificationService';
import {useAppStore} from '../store/useAppStore';
import {getTodayDateStr, parseTime} from '../utils/timeUtils';

export function useNotifications() {
  const scheduledTasks = useAppStore((s) => s.scheduledTasks);
  const beginTask = useAppStore((s) => s.beginTask);
  const skipTask = useAppStore((s) => s.skipTask);
  const addCheckIn = useAppStore((s) => s.addCheckIn);

  // Initialize channels and permissions
  useEffect(() => {
    async function init() {
      await setupNotificationChannels();
      await requestNotificationPermission();
    }
    init();
  }, []);

  // Schedule notifications for today's tasks
  useEffect(() => {
    const today = getTodayDateStr();
    const todayTasks = scheduledTasks.filter(
      (t) => t.date === today && t.status === 'pending',
    );

    todayTasks.forEach((task) => {
      const {hours, minutes} = parseTime(task.startTime);
      const scheduledDate = new Date();
      scheduledDate.setHours(hours, minutes, 0, 0);

      scheduleTaskReminder(task.id, task.name, task.icon, scheduledDate);
      scheduleTaskStart(task.id, task.name, task.icon, scheduledDate);
    });
  }, [scheduledTasks]);

  // Handle foreground notification actions
  useEffect(() => {
    const unsubscribe = setupForegroundHandler(
      (taskId) => beginTask(taskId),
      (taskId) => skipTask(taskId),
      (taskId) => addCheckIn(taskId, true),
      (taskId) => addCheckIn(taskId, false),
    );

    return unsubscribe;
  }, [beginTask, skipTask, addCheckIn]);
}
