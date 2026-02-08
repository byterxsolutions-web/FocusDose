import type {AchievementDef} from '../types';

export const XP_PER_TASK = 25;
export const XP_PER_SUBSTEP = 5;
export const XP_PER_CHECKIN_ON_TRACK = 10;
export const XP_STREAK_BONUS = 50; // bonus per streak day
export const XP_PERFECT_DAY = 100; // all tasks completed

export function getLevel(xp: number): number {
  // Each level requires progressively more XP
  // Level 1: 0, Level 2: 100, Level 3: 250, Level 4: 450, etc.
  let level = 1;
  let threshold = 100;
  let remaining = xp;
  while (remaining >= threshold) {
    remaining -= threshold;
    level++;
    threshold = Math.floor(threshold * 1.5);
  }
  return level;
}

export function getXPForNextLevel(xp: number): {current: number; needed: number} {
  let threshold = 100;
  let accumulated = 0;
  while (xp >= accumulated + threshold) {
    accumulated += threshold;
    threshold = Math.floor(threshold * 1.5);
  }
  return {current: xp - accumulated, needed: threshold};
}

export const achievementDefs: AchievementDef[] = [
  {
    id: 'first-task',
    name: 'First Step',
    description: 'Complete your first task',
    icon: '🌟',
    xpReward: 50,
    condition: 'first_task',
    threshold: 1,
  },
  {
    id: 'tasks-10',
    name: 'Getting Started',
    description: 'Complete 10 tasks',
    icon: '🔥',
    xpReward: 100,
    condition: 'tasks_completed',
    threshold: 10,
  },
  {
    id: 'tasks-50',
    name: 'Momentum Builder',
    description: 'Complete 50 tasks',
    icon: '⚡',
    xpReward: 250,
    condition: 'tasks_completed',
    threshold: 50,
  },
  {
    id: 'tasks-100',
    name: 'Century Club',
    description: 'Complete 100 tasks',
    icon: '💯',
    xpReward: 500,
    condition: 'tasks_completed',
    threshold: 100,
  },
  {
    id: 'tasks-500',
    name: 'Task Master',
    description: 'Complete 500 tasks',
    icon: '👑',
    xpReward: 1000,
    condition: 'tasks_completed',
    threshold: 500,
  },
  {
    id: 'streak-3',
    name: 'Three-peat',
    description: '3-day streak',
    icon: '🔥',
    xpReward: 75,
    condition: 'streak',
    threshold: 3,
  },
  {
    id: 'streak-7',
    name: 'Week Warrior',
    description: '7-day streak',
    icon: '🗓️',
    xpReward: 200,
    condition: 'streak',
    threshold: 7,
  },
  {
    id: 'streak-14',
    name: 'Two Week Titan',
    description: '14-day streak',
    icon: '💪',
    xpReward: 400,
    condition: 'streak',
    threshold: 14,
  },
  {
    id: 'streak-30',
    name: 'Monthly Master',
    description: '30-day streak',
    icon: '🏆',
    xpReward: 1000,
    condition: 'streak',
    threshold: 30,
  },
  {
    id: 'level-5',
    name: 'Level 5',
    description: 'Reach level 5',
    icon: '⭐',
    xpReward: 100,
    condition: 'level',
    threshold: 5,
  },
  {
    id: 'level-10',
    name: 'Level 10',
    description: 'Reach level 10',
    icon: '🌟',
    xpReward: 250,
    condition: 'level',
    threshold: 10,
  },
  {
    id: 'level-25',
    name: 'Level 25',
    description: 'Reach level 25',
    icon: '✨',
    xpReward: 500,
    condition: 'level',
    threshold: 25,
  },
  {
    id: 'checkins-10',
    name: 'Staying Focused',
    description: 'Stay on track for 10 check-ins',
    icon: '🎯',
    xpReward: 100,
    condition: 'check_ins',
    threshold: 10,
  },
  {
    id: 'checkins-50',
    name: 'Laser Focus',
    description: 'Stay on track for 50 check-ins',
    icon: '🔬',
    xpReward: 300,
    condition: 'check_ins',
    threshold: 50,
  },
  {
    id: 'perfect-day-1',
    name: 'Perfect Day',
    description: 'Complete every task in a day',
    icon: '🌈',
    xpReward: 150,
    condition: 'perfect_day',
    threshold: 1,
  },
];
