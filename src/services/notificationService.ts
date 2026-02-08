import notifee, {
  AndroidImportance,
  TriggerType,
  type TimestampTrigger,
  EventType,
} from '@notifee/react-native';

const CHANNEL_TASKS = 'task-reminders';
const CHANNEL_CHECKINS = 'check-ins';

export async function setupNotificationChannels() {
  await notifee.createChannel({
    id: CHANNEL_TASKS,
    name: 'Task Reminders',
    importance: AndroidImportance.HIGH,
    sound: 'default',
  });

  await notifee.createChannel({
    id: CHANNEL_CHECKINS,
    name: 'Check-ins',
    importance: AndroidImportance.HIGH,
    sound: 'default',
  });
}

export async function requestNotificationPermission(): Promise<boolean> {
  const settings = await notifee.requestPermission();
  return settings.authorizationStatus >= 1;
}

export async function scheduleTaskReminder(
  taskId: string,
  taskName: string,
  taskIcon: string,
  scheduledTime: Date,
) {
  // 5 minutes before
  const reminderTime = new Date(scheduledTime.getTime() - 5 * 60 * 1000);
  if (reminderTime.getTime() <= Date.now()) return;

  const trigger: TimestampTrigger = {
    type: TriggerType.TIMESTAMP,
    timestamp: reminderTime.getTime(),
  };

  await notifee.createTriggerNotification(
    {
      id: `task-reminder-${taskId}`,
      title: `${taskIcon} Coming up: ${taskName}`,
      body: 'Starting in 5 minutes',
      android: {
        channelId: CHANNEL_TASKS,
        smallIcon: 'ic_notification',
        pressAction: {id: 'default'},
      },
    },
    trigger,
  );
}

export async function scheduleTaskStart(
  taskId: string,
  taskName: string,
  taskIcon: string,
  scheduledTime: Date,
) {
  if (scheduledTime.getTime() <= Date.now()) return;

  const trigger: TimestampTrigger = {
    type: TriggerType.TIMESTAMP,
    timestamp: scheduledTime.getTime(),
  };

  await notifee.createTriggerNotification(
    {
      id: `task-start-${taskId}`,
      title: `${taskIcon} Time for: ${taskName}`,
      body: 'Tap to begin this task',
      android: {
        channelId: CHANNEL_TASKS,
        smallIcon: 'ic_notification',
        pressAction: {id: 'default'},
        actions: [
          {title: 'Begin', pressAction: {id: 'begin'}},
          {title: 'Skip', pressAction: {id: 'skip'}},
        ],
      },
    },
    trigger,
  );
}

export async function scheduleCheckIn(
  taskId: string,
  taskName: string,
  delayMinutes: number,
) {
  const trigger: TimestampTrigger = {
    type: TriggerType.TIMESTAMP,
    timestamp: Date.now() + delayMinutes * 60 * 1000,
  };

  await notifee.createTriggerNotification(
    {
      id: `checkin-${taskId}-${Date.now()}`,
      title: '🎯 Check-in Time!',
      body: `Are you still on track with "${taskName}"?`,
      android: {
        channelId: CHANNEL_CHECKINS,
        smallIcon: 'ic_notification',
        pressAction: {id: 'default'},
        actions: [
          {title: 'Yes, on track!', pressAction: {id: 'checkin-yes'}},
          {title: 'No, need help', pressAction: {id: 'checkin-no'}},
        ],
      },
    },
    trigger,
  );
}

export async function scheduleBreakReminder(delayMinutes: number) {
  const trigger: TimestampTrigger = {
    type: TriggerType.TIMESTAMP,
    timestamp: Date.now() + delayMinutes * 60 * 1000,
  };

  await notifee.createTriggerNotification(
    {
      id: `break-${Date.now()}`,
      title: '☕ Break Time!',
      body: 'Take a breather. You earned it!',
      android: {
        channelId: CHANNEL_TASKS,
        smallIcon: 'ic_notification',
        pressAction: {id: 'default'},
      },
    },
    trigger,
  );
}

export async function scheduleAppointmentReminders(
  appointmentId: string,
  title: string,
  scheduledTime: Date,
) {
  // Reminder intervals: 24h, 6h, 1h, 15min before
  const reminders = [
    {minutesBefore: 24 * 60, label: 'tomorrow'},
    {minutesBefore: 6 * 60, label: 'in 6 hours'},
    {minutesBefore: 60, label: 'in 1 hour'},
    {minutesBefore: 15, label: 'in 15 minutes'},
  ];

  for (const reminder of reminders) {
    const reminderTime = new Date(
      scheduledTime.getTime() - reminder.minutesBefore * 60 * 1000,
    );
    if (reminderTime.getTime() <= Date.now()) continue;

    const trigger: TimestampTrigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: reminderTime.getTime(),
    };

    await notifee.createTriggerNotification(
      {
        id: `appt-${appointmentId}-${reminder.minutesBefore}`,
        title: `📅 ${title}`,
        body: `Starting ${reminder.label}`,
        android: {
          channelId: CHANNEL_TASKS,
          smallIcon: 'ic_notification',
          pressAction: {id: 'default'},
        },
      },
      trigger,
    );
  }
}

export async function cancelAppointmentReminders(appointmentId: string) {
  const intervals = [24 * 60, 6 * 60, 60, 15];
  for (const mins of intervals) {
    await notifee.cancelNotification(`appt-${appointmentId}-${mins}`);
  }
}

export async function cancelAllNotifications() {
  await notifee.cancelAllNotifications();
}

export function setupForegroundHandler(
  onBegin: (taskId: string) => void,
  onSkip: (taskId: string) => void,
  onCheckInYes: (taskId: string) => void,
  onCheckInNo: (taskId: string) => void,
) {
  return notifee.onForegroundEvent(({type, detail}) => {
    if (type === EventType.ACTION_PRESS && detail.pressAction) {
      const notifId = detail.notification?.id || '';
      const taskId = notifId.replace(/^(task-start-|task-reminder-|checkin-)/, '').split('-')[0];

      switch (detail.pressAction.id) {
        case 'begin':
          onBegin(taskId);
          break;
        case 'skip':
          onSkip(taskId);
          break;
        case 'checkin-yes':
          onCheckInYes(taskId);
          break;
        case 'checkin-no':
          onCheckInNo(taskId);
          break;
      }
    }
  });
}
