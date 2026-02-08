import {useEffect} from 'react';
import {useAppStore} from '../store/useAppStore';
import {buildDailySchedule} from '../utils/scheduler';
import {getTodayDateStr} from '../utils/timeUtils';

export function useScheduler() {
  const taskTemplates = useAppStore((s) => s.taskTemplates);
  const appointments = useAppStore((s) => s.appointments);
  const preferences = useAppStore((s) => s.preferences);
  const scheduledTasks = useAppStore((s) => s.scheduledTasks);
  const setScheduledTasks = useAppStore((s) => s.setScheduledTasks);
  const hasHydrated = useAppStore((s) => s._hasHydrated);

  useEffect(() => {
    if (!hasHydrated) return;

    const today = getTodayDateStr();
    const hasTodaySchedule = scheduledTasks.some((t) => t.date === today);

    if (!hasTodaySchedule && taskTemplates.some((t) => t.enabled)) {
      const schedule = buildDailySchedule(
        taskTemplates,
        appointments,
        preferences.wakeTime,
        preferences.bedTime,
        preferences.breakDuration,
      );
      // Keep old days' data, add today
      setScheduledTasks([
        ...scheduledTasks.filter((t) => t.date !== today),
        ...schedule,
      ]);
    }
  }, [hasHydrated]);
}
