import type {TaskTemplate, Appointment, ScheduledTask} from '../types';
import {
  timeToMinutes,
  minutesToTime,
  addMinutes,
  isTimeBefore,
  getTodayDateStr,
  getDayOfWeek,
} from './timeUtils';

interface TimeSlot {
  start: string; // HH:mm
  end: string; // HH:mm
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

export function buildDailySchedule(
  templates: TaskTemplate[],
  appointments: Appointment[],
  wakeTime: string,
  bedTime: string,
  breakDuration: number,
): ScheduledTask[] {
  const today = getTodayDateStr();
  const dayOfWeek = getDayOfWeek();

  // Get enabled templates
  const enabledTasks = templates.filter((t) => t.enabled);
  if (enabledTasks.length === 0) return [];

  // Get today's appointments sorted by start time
  const todayAppts = appointments
    .filter((a) => a.days.includes(dayOfWeek))
    .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

  // Build blocked time ranges (appointments + their buffers)
  const blockedRanges: TimeSlot[] = todayAppts.map((a) => ({
    start: a.bufferBefore > 0 ? addMinutes(a.startTime, -a.bufferBefore) : a.startTime,
    end: a.endTime,
  }));

  // Find free time slots between wake and bed, excluding blocked ranges
  const freeSlots = findFreeSlots(wakeTime, bedTime, blockedRanges);

  // Schedule tasks into free slots
  const scheduled: ScheduledTask[] = [];
  let slotIndex = 0;
  let currentTime = freeSlots.length > 0 ? freeSlots[0].start : wakeTime;

  for (const template of enabledTasks) {
    if (slotIndex >= freeSlots.length) break;

    const slot = freeSlots[slotIndex];
    const availableMinutes =
      timeToMinutes(slot.end) - timeToMinutes(currentTime);

    if (availableMinutes < template.duration) {
      // Move to next slot
      slotIndex++;
      if (slotIndex >= freeSlots.length) break;
      currentTime = freeSlots[slotIndex].start;

      const newAvailable =
        timeToMinutes(freeSlots[slotIndex].end) -
        timeToMinutes(currentTime);
      if (newAvailable < template.duration) continue;
    }

    const startTime = currentTime;
    const endTime = addMinutes(startTime, template.duration);

    scheduled.push({
      id: generateId(),
      templateId: template.id,
      name: template.name,
      icon: template.icon,
      startTime,
      endTime,
      duration: template.duration,
      status: 'pending',
      subSteps: [...template.subSteps],
      completedSteps: [],
      category: template.category,
      date: today,
      xpEarned: 0,
    });

    // Advance current time by task duration + break
    currentTime = addMinutes(endTime, breakDuration);

    // If we've passed the end of current slot, move to next
    if (
      timeToMinutes(currentTime) >= timeToMinutes(slot.end) &&
      slotIndex < freeSlots.length - 1
    ) {
      slotIndex++;
      currentTime = freeSlots[slotIndex].start;
    }
  }

  return scheduled;
}

function findFreeSlots(
  wakeTime: string,
  bedTime: string,
  blockedRanges: TimeSlot[],
): TimeSlot[] {
  if (blockedRanges.length === 0) {
    return [{start: wakeTime, end: bedTime}];
  }

  const slots: TimeSlot[] = [];
  let cursor = wakeTime;

  for (const blocked of blockedRanges) {
    if (isTimeBefore(cursor, blocked.start)) {
      slots.push({start: cursor, end: blocked.start});
    }
    // Move cursor to after the blocked range
    if (
      timeToMinutes(blocked.end) > timeToMinutes(cursor)
    ) {
      cursor = blocked.end;
    }
  }

  // Add remaining time after last blocked range
  if (isTimeBefore(cursor, bedTime)) {
    slots.push({start: cursor, end: bedTime});
  }

  return slots;
}
