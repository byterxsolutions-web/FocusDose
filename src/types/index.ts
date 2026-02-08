export type TaskCategory = 'hygiene' | 'health' | 'household' | 'work' | 'social' | 'custom';

export type TaskStatus = 'pending' | 'active' | 'completed' | 'skipped';

export type TimeOfDay = 'morning' | 'midday' | 'afternoon' | 'evening' | 'anytime';

export interface SubStep {
  id: string;
  label: string;
}

export interface TaskTemplate {
  id: string;
  name: string;
  duration: number; // minutes
  icon: string;
  category: TaskCategory;
  subSteps: SubStep[];
  enabled: boolean;
  isCustom: boolean;
  timeOfDay: TimeOfDay; // when this task should be scheduled
}

export interface Appointment {
  id: string;
  title: string;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  days: number[]; // 0=Sun, 1=Mon, ..., 6=Sat
  bufferBefore: number; // minutes of travel/prep time
  isRecurring: boolean;
  color: string;
}

export interface ScheduledTask {
  id: string;
  templateId: string;
  name: string;
  icon: string;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  duration: number; // minutes
  status: TaskStatus;
  subSteps: SubStep[];
  completedSteps: string[]; // ids of completed sub-steps
  category: TaskCategory;
  date: string; // YYYY-MM-DD
  xpEarned: number;
}

export interface UserPreferences {
  name: string;
  wakeTime: string; // HH:mm
  bedTime: string; // HH:mm
  breakDuration: number; // minutes between tasks
  checkInInterval: number; // minutes between check-ins
}

export interface SubscriptionStatus {
  isTrialActive: boolean;
  trialStartDate: string | null; // ISO date
  trialEndDate: string | null; // ISO date
  isPurchased: boolean;
  purchaseDate: string | null;
  expiryDate: string | null;
  productId: string | null;
}

export interface CheckInResponse {
  id: string;
  taskId: string;
  timestamp: string;
  onTrack: boolean;
  date: string;
}

// === GAMIFICATION ===

export interface GamificationState {
  xp: number;
  level: number;
  currentStreak: number; // consecutive days with all tasks done
  longestStreak: number;
  lastCompletedDate: string | null; // YYYY-MM-DD
  totalTasksCompleted: number;
  totalCheckInsOnTrack: number;
  achievements: Achievement[];
}

export interface Achievement {
  id: string;
  unlockedAt: string; // ISO date
}

export interface AchievementDef {
  id: string;
  name: string;
  description: string;
  icon: string;
  xpReward: number;
  condition: 'tasks_completed' | 'streak' | 'level' | 'check_ins' | 'first_task' | 'perfect_day';
  threshold: number;
}
