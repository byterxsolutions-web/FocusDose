import {useEffect} from 'react';
import {
  setupNotificationChannels,
  requestNotificationPermission,
  scheduleTaskReminder,
  scheduleTaskStart,
  scheduleAppointmentReminders,
  setupForegroundHandler,
} from '../services/notificationService';
import {useAppStore} from '../store/useAppStore';
import {getTodayDateStr, getDayOfWeek, parseTime} from '../utils/timeUtils';

export function useNotifications() {
  const scheduledTasks = useAppStore((s) => s.scheduledTasks);
  const appointments = useAppStore((s) => s.appointments);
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

  // Schedule appointment reminders (24h, 6h, 1h, 15min before)
  useEffect(() => {
    const dayOfWeek = getDayOfWeek();
    const todayAppts = appointments.filter((a) => a.days.includes(dayOfWeek));

    todayAppts.forEach((appt) => {
      const {hours, minutes} = parseTime(appt.startTime);
      const apptDate = new Date();
      apptDate.setHours(hours, minutes, 0, 0);
      scheduleAppointmentReminders(appt.id, appt.title, apptDate);
    });
  }, [appointments]);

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
