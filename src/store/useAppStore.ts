import {create} from 'zustand';
import {createJSONStorage, persist, type StateStorage} from 'zustand/middleware';
import type {
  TaskTemplate,
  Appointment,
  ScheduledTask,
  UserPreferences,
  SubscriptionStatus,
  CheckInResponse,
  GamificationState,
  Achievement,
  TaskCategory,
  SubStep,
} from '../types';
import {defaultTaskTemplates} from '../data/taskTemplates';
import {
  achievementDefs,
  getLevel,
  XP_PER_TASK,
  XP_PER_SUBSTEP,
  XP_PER_CHECKIN_ON_TRACK,
  XP_STREAK_BONUS,
  XP_PERFECT_DAY,
} from '../data/achievements';

// MMKV lazy init — constructor must run after native modules are ready
let mmkvInstance: any = null;
let mmkvFailed = false;

function getMMKV() {
  if (mmkvInstance) return mmkvInstance;
  if (mmkvFailed) return null;
  try {
    const {MMKV} = require('react-native-mmkv');
    mmkvInstance = new MMKV({id: 'focusdose-app-storage'});
    return mmkvInstance;
  } catch (e) {
    console.warn('[FocusDose] MMKV init failed, will retry:', e);
    // Don't set mmkvFailed permanently — retry next call
    return null;
  }
}

// In-memory fallback that syncs to MMKV once available
const memoryStore: Record<string, string> = {};

const appStorage: StateStorage = {
  getItem: (name: string): string | null => {
    const mmkv = getMMKV();
    if (mmkv) {
      const value = mmkv.getString(name);
      return value ?? null;
    }
    return memoryStore[name] ?? null;
  },
  setItem: (name: string, value: string): void => {
    const mmkv = getMMKV();
    if (mmkv) {
      mmkv.set(name, value);
    }
    // Always write to memory too so hydration works even if MMKV is slow
    memoryStore[name] = value;
  },
  removeItem: (name: string): void => {
    const mmkv = getMMKV();
    if (mmkv) {
      mmkv.delete(name);
    }
    delete memoryStore[name];
  },
};

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

function getTodayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function isYesterday(dateStr: string): boolean {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const y = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
  return dateStr === y;
}

interface AppState {
  // Onboarding
  hasCompletedOnboarding: boolean;
  setOnboardingComplete: () => void;

  // User preferences
  preferences: UserPreferences;
  updatePreferences: (updates: Partial<UserPreferences>) => void;

  // Task templates
  taskTemplates: TaskTemplate[];
  toggleTemplate: (id: string) => void;
  clearAllTemplates: () => void;
  enableAllTemplates: () => void;
  addCustomTemplate: (template: Omit<TaskTemplate, 'id' | 'isCustom' | 'enabled'>) => void;
  updateCustomTemplate: (id: string, updates: Partial<TaskTemplate>) => void;
  removeCustomTemplate: (id: string) => void;

  // Appointments
  appointments: Appointment[];
  addAppointment: (appt: Omit<Appointment, 'id'>) => void;
  updateAppointment: (id: string, updates: Partial<Appointment>) => void;
  removeAppointment: (id: string) => void;

  // Scheduled tasks (daily instances)
  scheduledTasks: ScheduledTask[];
  setScheduledTasks: (tasks: ScheduledTask[]) => void;
  updateTaskStatus: (id: string, status: ScheduledTask['status']) => void;
  completeSubStep: (taskId: string, stepId: string) => void;
  beginTask: (id: string) => void;
  skipTask: (id: string) => void;
  dismissTask: (id: string) => void;

  // Check-ins
  checkInResponses: CheckInResponse[];
  addCheckIn: (taskId: string, onTrack: boolean) => void;

  // Subscription
  subscription: SubscriptionStatus;
  startTrial: () => void;
  setPurchased: (productId: string) => void;
  isSubscriptionActive: () => boolean;

  // Gamification
  gamification: GamificationState;
  addXP: (amount: number) => void;
  checkAchievements: () => Achievement[];
  recordPerfectDay: () => void;

  // Hydration
  _hasHydrated: boolean;
  setHasHydrated: (v: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Onboarding
      hasCompletedOnboarding: false,
      setOnboardingComplete: () => set({hasCompletedOnboarding: true}),

      // User preferences
      preferences: {
        name: '',
        wakeTime: '07:00',
        bedTime: '22:00',
        breakDuration: 10,
        checkInInterval: 20,
      },
      updatePreferences: (updates) =>
        set((s) => ({preferences: {...s.preferences, ...updates}})),

      // Task templates
      taskTemplates: defaultTaskTemplates,
      toggleTemplate: (id) =>
        set((s) => ({
          taskTemplates: s.taskTemplates.map((t) =>
            t.id === id ? {...t, enabled: !t.enabled} : t,
          ),
        })),
      clearAllTemplates: () =>
        set((s) => ({
          taskTemplates: s.taskTemplates.map((t) => ({...t, enabled: false})),
        })),
      enableAllTemplates: () =>
        set((s) => ({
          taskTemplates: s.taskTemplates.map((t) => ({...t, enabled: true})),
        })),
      addCustomTemplate: (template) => {
        const newTemplate: TaskTemplate = {
          ...template,
          id: generateId(),
          isCustom: true,
          enabled: true,
        };
        set((s) => ({taskTemplates: [...s.taskTemplates, newTemplate]}));
      },
      updateCustomTemplate: (id, updates) =>
        set((s) => ({
          taskTemplates: s.taskTemplates.map((t) =>
            t.id === id && t.isCustom ? {...t, ...updates} : t,
          ),
        })),
      removeCustomTemplate: (id) =>
        set((s) => ({
          taskTemplates: s.taskTemplates.filter((t) => !(t.id === id && t.isCustom)),
        })),

      // Appointments
      appointments: [],
      addAppointment: (appt) => {
        const newAppt: Appointment = {...appt, id: generateId()};
        set((s) => ({appointments: [...s.appointments, newAppt]}));
      },
      updateAppointment: (id, updates) =>
        set((s) => ({
          appointments: s.appointments.map((a) =>
            a.id === id ? {...a, ...updates} : a,
          ),
        })),
      removeAppointment: (id) =>
        set((s) => ({
          appointments: s.appointments.filter((a) => a.id !== id),
        })),

      // Scheduled tasks
      scheduledTasks: [],
      setScheduledTasks: (tasks) => set({scheduledTasks: tasks}),
      updateTaskStatus: (id, status) =>
        set((s) => ({
          scheduledTasks: s.scheduledTasks.map((t) =>
            t.id === id ? {...t, status} : t,
          ),
        })),
      completeSubStep: (taskId, stepId) => {
        const state = get();
        const task = state.scheduledTasks.find((t) => t.id === taskId);
        if (!task || task.completedSteps.includes(stepId)) return;

        const newCompleted = [...task.completedSteps, stepId];
        const allDone = newCompleted.length >= task.subSteps.length;

        let xpGain = XP_PER_SUBSTEP;
        if (allDone) {
          xpGain += XP_PER_TASK;
        }

        set((s) => ({
          scheduledTasks: s.scheduledTasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  completedSteps: newCompleted,
                  status: allDone ? 'completed' : t.status,
                  xpEarned: t.xpEarned + xpGain,
                }
              : t,
          ),
        }));

        // Update gamification
        get().addXP(xpGain);
        if (allDone) {
          set((s) => ({
            gamification: {
              ...s.gamification,
              totalTasksCompleted: s.gamification.totalTasksCompleted + 1,
            },
          }));
          get().checkAchievements();

          // Check if all today's tasks are now done
          const todayTasks = get().scheduledTasks.filter(
            (t) => t.date === getTodayStr(),
          );
          const allTodayDone = todayTasks.every(
            (t) => t.status === 'completed' || t.status === 'skipped',
          );
          if (allTodayDone && todayTasks.length > 0) {
            get().recordPerfectDay();
          }
        }
      },
      beginTask: (id) =>
        set((s) => ({
          scheduledTasks: s.scheduledTasks.map((t) =>
            t.id === id ? {...t, status: 'active'} : t,
          ),
        })),
      skipTask: (id) =>
        set((s) => ({
          scheduledTasks: s.scheduledTasks.map((t) =>
            t.id === id ? {...t, status: 'skipped'} : t,
          ),
        })),
      dismissTask: (id) =>
        set((s) => ({
          scheduledTasks: s.scheduledTasks.filter((t) => t.id !== id),
        })),

      // Check-ins
      checkInResponses: [],
      addCheckIn: (taskId, onTrack) => {
        const newCheckIn: CheckInResponse = {
          id: generateId(),
          taskId,
          timestamp: new Date().toISOString(),
          onTrack,
          date: getTodayStr(),
        };
        set((s) => ({
          checkInResponses: [newCheckIn, ...s.checkInResponses],
        }));
        if (onTrack) {
          get().addXP(XP_PER_CHECKIN_ON_TRACK);
          set((s) => ({
            gamification: {
              ...s.gamification,
              totalCheckInsOnTrack: s.gamification.totalCheckInsOnTrack + 1,
            },
          }));
          get().checkAchievements();
        }
      },

      // Subscription
      subscription: {
        isTrialActive: false,
        trialStartDate: null,
        trialEndDate: null,
        isPurchased: false,
        purchaseDate: null,
        expiryDate: null,
        productId: null,
      },
      startTrial: () => {
        const now = new Date();
        const end = new Date(now);
        end.setDate(end.getDate() + 7);
        set({
          subscription: {
            isTrialActive: true,
            trialStartDate: now.toISOString(),
            trialEndDate: end.toISOString(),
            isPurchased: false,
            purchaseDate: null,
            expiryDate: null,
            productId: null,
          },
        });
      },
      setPurchased: (productId) => {
        const now = new Date();
        const expiry = new Date(now);
        expiry.setMonth(expiry.getMonth() + 1);
        set((s) => ({
          subscription: {
            ...s.subscription,
            isPurchased: true,
            purchaseDate: now.toISOString(),
            expiryDate: expiry.toISOString(),
            productId,
            isTrialActive: false,
          },
        }));
      },
      isSubscriptionActive: () => {
        const sub = get().subscription;
        if (sub.isPurchased && sub.expiryDate) {
          return new Date(sub.expiryDate) > new Date();
        }
        if (sub.isTrialActive && sub.trialEndDate) {
          return new Date(sub.trialEndDate) > new Date();
        }
        return false;
      },

      // Gamification
      gamification: {
        xp: 0,
        level: 1,
        currentStreak: 0,
        longestStreak: 0,
        lastCompletedDate: null,
        totalTasksCompleted: 0,
        totalCheckInsOnTrack: 0,
        achievements: [],
      },
      addXP: (amount) =>
        set((s) => {
          const newXP = s.gamification.xp + amount;
          return {
            gamification: {
              ...s.gamification,
              xp: newXP,
              level: getLevel(newXP),
            },
          };
        }),
      checkAchievements: () => {
        const state = get();
        const g = state.gamification;
        const unlocked = g.achievements.map((a) => a.id);
        const newAchievements: Achievement[] = [];

        for (const def of achievementDefs) {
          if (unlocked.includes(def.id)) continue;

          let earned = false;
          switch (def.condition) {
            case 'first_task':
              earned = g.totalTasksCompleted >= def.threshold;
              break;
            case 'tasks_completed':
              earned = g.totalTasksCompleted >= def.threshold;
              break;
            case 'streak':
              earned = g.currentStreak >= def.threshold;
              break;
            case 'level':
              earned = g.level >= def.threshold;
              break;
            case 'check_ins':
              earned = g.totalCheckInsOnTrack >= def.threshold;
              break;
          }

          if (earned) {
            newAchievements.push({
              id: def.id,
              unlockedAt: new Date().toISOString(),
            });
          }
        }

        if (newAchievements.length > 0) {
          const bonusXP = newAchievements.reduce((sum, a) => {
            const def = achievementDefs.find((d) => d.id === a.id);
            return sum + (def?.xpReward || 0);
          }, 0);

          set((s) => ({
            gamification: {
              ...s.gamification,
              xp: s.gamification.xp + bonusXP,
              level: getLevel(s.gamification.xp + bonusXP),
              achievements: [...s.gamification.achievements, ...newAchievements],
            },
          }));
        }

        return newAchievements;
      },
      recordPerfectDay: () => {
        const state = get();
        const today = getTodayStr();
        const g = state.gamification;

        let newStreak = 1;
        if (g.lastCompletedDate && isYesterday(g.lastCompletedDate)) {
          newStreak = g.currentStreak + 1;
        }

        const streakBonus = XP_STREAK_BONUS * newStreak;
        const totalXP = g.xp + XP_PERFECT_DAY + streakBonus;

        set({
          gamification: {
            ...g,
            xp: totalXP,
            level: getLevel(totalXP),
            currentStreak: newStreak,
            longestStreak: Math.max(g.longestStreak, newStreak),
            lastCompletedDate: today,
          },
        });

        // Check for streak/level achievements after update
        get().checkAchievements();
      },

      // Hydration
      _hasHydrated: false,
      setHasHydrated: (v) => set({_hasHydrated: v}),
    }),
    {
      name: 'focusdose-app-storage',
      storage: createJSONStorage(() => appStorage),
      partialize: (state) => ({
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        preferences: state.preferences,
        taskTemplates: state.taskTemplates,
        appointments: state.appointments,
        scheduledTasks: state.scheduledTasks,
        checkInResponses: state.checkInResponses,
        subscription: state.subscription,
        gamification: state.gamification,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHasHydrated(true);
        }
      },
    },
  ),
);
