import type {TaskTemplate, Appointment, ScheduledTask, TimeOfDay} from '../types';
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

// Map timeOfDay to approximate hour ranges within the user's waking hours
function getTimeOfDayRange(
  timeOfDay: TimeOfDay,
  wakeMinutes: number,
  bedMinutes: number,
): {earliest: number; latest: number} {
  const totalWaking = bedMinutes - wakeMinutes;
  const quarter = Math.floor(totalWaking / 4);

  switch (timeOfDay) {
    case 'morning':
      return {earliest: wakeMinutes, latest: wakeMinutes + quarter};
    case 'midday':
      return {earliest: wakeMinutes + quarter, latest: wakeMinutes + quarter * 2};
    case 'afternoon':
      return {earliest: wakeMinutes + quarter * 2, latest: wakeMinutes + quarter * 3};
    case 'evening':
      return {earliest: wakeMinutes + quarter * 3, latest: bedMinutes};
    case 'anytime':
    default:
      return {earliest: wakeMinutes, latest: bedMinutes};
  }
}

// Sort templates by their preferred time of day
const timeOfDayOrder: Record<TimeOfDay, number> = {
  morning: 0,
  midday: 1,
  afternoon: 2,
  evening: 3,
  anytime: 1.5, // anytime goes in the middle
};

export function buildDailySchedule(
  templates: TaskTemplate[],
  appointments: Appointment[],
  wakeTime: string,
  bedTime: string,
  breakDuration: number,
): ScheduledTask[] {
  const today = getTodayDateStr();
  const dayOfWeek = getDayOfWeek();
  const wakeMinutes = timeToMinutes(wakeTime);
  const bedMinutes = timeToMinutes(bedTime);

  // Get enabled templates sorted by time of day
  const enabledTasks = templates
    .filter((t) => t.enabled)
    .sort((a, b) => {
      const orderA = timeOfDayOrder[a.timeOfDay || 'anytime'];
      const orderB = timeOfDayOrder[b.timeOfDay || 'anytime'];
      return orderA - orderB;
    });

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

  // Schedule each task in its preferred time range
  const scheduled: ScheduledTask[] = [];
  const usedSlots: TimeSlot[] = []; // Track what's been scheduled

  for (const template of enabledTasks) {
    const range = getTimeOfDayRange(
      template.timeOfDay || 'anytime',
      wakeMinutes,
      bedMinutes,
    );

    let placed = false;

    // Try to place in the preferred time range first
    for (const slot of freeSlots) {
      const slotStart = timeToMinutes(slot.start);
      const slotEnd = timeToMinutes(slot.end);

      // Find the best start time within this slot that overlaps with preferred range
      const effectiveStart = Math.max(slotStart, range.earliest);
      const effectiveEnd = Math.min(slotEnd, range.latest);

      if (effectiveEnd - effectiveStart < template.duration) continue;

      // Find a gap in this region that isn't already used
      let cursor = effectiveStart;
      for (const used of usedSlots) {
        const usedStart = timeToMinutes(used.start);
        const usedEnd = timeToMinutes(used.end);
        if (usedEnd > cursor && usedStart < effectiveEnd) {
          cursor = Math.max(cursor, usedEnd + breakDuration);
        }
      }

      if (cursor + template.duration <= effectiveEnd) {
        const startTime = minutesToTime(cursor);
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

        usedSlots.push({start: startTime, end: endTime});
        placed = true;
        break;
      }
    }

    // If couldn't place in preferred range, try anywhere
    if (!placed) {
      for (const slot of freeSlots) {
        const slotStart = timeToMinutes(slot.start);
        const slotEnd = timeToMinutes(slot.end);

        let cursor = slotStart;
        for (const used of usedSlots) {
          const usedStart = timeToMinutes(used.start);
          const usedEnd = timeToMinutes(used.end);
          if (usedEnd > cursor && usedStart < slotEnd) {
            cursor = Math.max(cursor, usedEnd + breakDuration);
          }
        }

        if (cursor + template.duration <= slotEnd) {
          const startTime = minutesToTime(cursor);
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

          usedSlots.push({start: startTime, end: endTime});
          break;
        }
      }
    }
  }

  // Sort final schedule by start time
  scheduled.sort(
    (a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime),
  );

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
    if (timeToMinutes(blocked.end) > timeToMinutes(cursor)) {
      cursor = blocked.end;
    }
  }

  if (isTimeBefore(cursor, bedTime)) {
    slots.push({start: cursor, end: bedTime});
  }

  return slots;
}
