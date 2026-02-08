# FocusDose

**Your daily dose of focus.** An ADHD-friendly task management app that turns overwhelming days into manageable, rewarding routines.

Built by [ByteRX Solutions](https://byterxsolutions-web.github.io/)

---

## What is FocusDose?

FocusDose is designed specifically for people with ADHD who struggle with daily task management. Instead of generic to-do lists that pile up and cause anxiety, FocusDose uses **smart scheduling**, **periodic check-ins**, and **task breakdown** to keep you moving through your day one step at a time.

### The Problem
- Traditional to-do apps create overwhelming lists
- People with ADHD often know *what* to do but struggle with *when* and *how*
- Starting tasks feels harder than the tasks themselves
- Losing focus mid-task leads to abandoned work

### The Solution
- **Smart Scheduling** -- automatically fits your tasks around appointments and fixed commitments
- **Check-ins** -- gentle "Are you still on track?" nudges at your preferred interval
- **Task Breakdown** -- when you're stuck, tasks split into bite-sized sub-steps
- **Gamification** -- earn XP, level up, maintain streaks, and unlock achievements

---

## Features

### Smart Daily Scheduling
Set your wake-up and bedtime, add your appointments, and FocusDose builds your daily schedule automatically. Tasks are slotted into free time with mandatory breaks between them -- no more decision fatigue about what to do next.

### 22 Pre-Built Task Templates
Get started immediately with common daily tasks across 5 categories:

| Category | Tasks |
|----------|-------|
| **Hygiene** | Brush teeth, Shower, Skincare, Get dressed |
| **Health** | Take medication, Exercise, Eat meals, Drink water |
| **Household** | Make bed, Do dishes, Laundry, Take out trash, Tidy room, Vacuum |
| **Work** | Check email, Focus work block, Meeting prep |
| **Social** | Call friend/family, Text replies |

Plus create unlimited custom tasks with your own sub-steps.

### Periodic Check-ins
Every 20 minutes (configurable), FocusDose asks: *"Are you still on track?"*
- **Yes** -- great, keep going!
- **No, I need help** -- triggers a task breakdown showing your next sub-step

### Task Breakdown
Every task has sub-steps. When you're stuck, the breakdown view shows exactly what to do next -- one small step at a time, with visual progress tracking.

### Gamification System
- **XP Rewards** -- earn points for completing tasks, sub-steps, and check-ins
- **Leveling** -- progress through levels with increasing thresholds
- **Daily Streaks** -- maintain consecutive days of task completion
- **15 Achievements** -- unlock milestones like "First Steps", "Week Warrior", "Centurion", and more

### Appointment Management
Add one-time or recurring appointments as fixed anchors in your schedule. FocusDose builds around them, including buffer time before each one.

---

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| React Native 0.83.1 | Cross-platform mobile framework |
| TypeScript | Type-safe development |
| Zustand + MMKV | State management with encrypted persistence |
| React Navigation | Stack + Tab navigation |
| Notifee | Local notifications and check-in reminders |
| Reanimated v4 | Smooth animations and transitions |
| date-fns | Date/time utilities |

---

## Architecture

```
src/
  components/       # Reusable UI (GlassCard, TaskCard, CheckInModal, TaskBreakdown)
  data/             # Pre-built task templates and achievement definitions
  hooks/            # Custom hooks (useNotifications, useScheduler)
  navigation/       # React Navigation setup
  screens/          # App screens (Today, Tasks, Schedule, Profile, Onboarding)
  services/         # Notification and subscription services
  store/            # Zustand store with MMKV persistence
  theme/            # Design tokens, colors, typography
  types/            # TypeScript type definitions
  utils/            # Scheduling algorithm and time utilities
```

### Key Design Decisions
- **Calm Blue (#1565C0) + Teal (#00897B)** color palette -- low-stimulation, ADHD-friendly
- **Glassmorphism** card design -- modern, clean aesthetic
- **Encrypted storage** -- user data stored securely with MMKV
- **Offline-first** -- everything works without internet

---

## Building

### Prerequisites
- Node.js 18+
- Android SDK (API 34+)
- JDK 21

### Setup
```sh
git clone https://github.com/byterxsolutions-web/FocusDose.git
cd FocusDose
npm install
```

### Development
```sh
npm start                    # Start Metro bundler
npm run android              # Build and run on Android
```

### Release Build
```sh
cd android
./gradlew.bat app:bundleRelease    # Generate AAB for Play Store
```

---

## Monetization

FocusDose uses a subscription model:
- **7-day free trial** on first install
- Monthly subscription after trial expires
- No ads, ever

---

## Roadmap

- [ ] Points shop (spend XP on theme unlocks, break extensions, skip tokens)
- [ ] Leaderboards (opt-in, privacy-first)
- [ ] iOS support
- [ ] Widget for home screen schedule preview
- [ ] Weekly/monthly progress reports

---

## License

Proprietary -- ByteRX Solutions. All rights reserved.
