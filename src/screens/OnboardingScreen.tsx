import React, {useState} from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import Animated, {
  FadeInRight,
  FadeOutLeft,
} from 'react-native-reanimated';
import {colors, spacing, typography, borderRadius} from '../theme/theme';
import {useAppStore} from '../store/useAppStore';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {RootStackParamList} from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

const STEPS = ['name', 'schedule', 'breaks', 'checkin'] as const;

const WAKE_OPTIONS = ['06:00', '06:30', '07:00', '07:30', '08:00', '08:30', '09:00'];
const BED_OPTIONS = ['21:00', '21:30', '22:00', '22:30', '23:00', '23:30', '00:00'];
const BREAK_OPTIONS = [5, 10, 15, 20];
const CHECKIN_OPTIONS = [15, 20, 30, 45];

function formatTimeDisplay(t: string): string {
  const [h, m] = t.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${m.toString().padStart(2, '0')} ${period}`;
}

export function OnboardingScreen({navigation}: Props) {
  const updatePreferences = useAppStore((s) => s.updatePreferences);
  const setOnboardingComplete = useAppStore((s) => s.setOnboardingComplete);
  const startTrial = useAppStore((s) => s.startTrial);

  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [wakeTime, setWakeTime] = useState('07:00');
  const [bedTime, setBedTime] = useState('22:00');
  const [breakDuration, setBreakDuration] = useState(10);
  const [checkInInterval, setCheckInInterval] = useState(20);

  const currentStep = STEPS[step];

  const canContinue = () => {
    if (currentStep === 'name') return name.trim().length > 0;
    return true;
  };

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      // Save and finish
      updatePreferences({name: name.trim(), wakeTime, bedTime, breakDuration, checkInInterval});
      setOnboardingComplete();
      startTrial();
      navigation.replace('Main');
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  return (
    <View style={styles.container}>
      {/* Progress dots */}
      <View style={styles.progress}>
        {STEPS.map((_, i) => (
          <View
            key={i}
            style={[styles.dot, i <= step && styles.dotActive]}
          />
        ))}
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentInner}
        keyboardShouldPersistTaps="handled">
        {currentStep === 'name' && (
          <Animated.View entering={FadeInRight.duration(300)} exiting={FadeOutLeft.duration(200)}>
            <Text style={styles.emoji}>👋</Text>
            <Text style={styles.title}>What's your name?</Text>
            <Text style={styles.subtitle}>
              We'll use this to personalize your experience.
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Your name"
              placeholderTextColor={colors.textMuted}
              value={name}
              onChangeText={setName}
              autoFocus
              returnKeyType="next"
              onSubmitEditing={() => canContinue() && handleNext()}
            />
          </Animated.View>
        )}

        {currentStep === 'schedule' && (
          <Animated.View entering={FadeInRight.duration(300)} exiting={FadeOutLeft.duration(200)}>
            <Text style={styles.emoji}>⏰</Text>
            <Text style={styles.title}>When do you wake up & go to bed?</Text>
            <Text style={styles.subtitle}>
              We'll schedule your tasks within these hours.
            </Text>

            <Text style={styles.label}>Wake up time</Text>
            <View style={styles.optionRow}>
              {WAKE_OPTIONS.map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[styles.option, wakeTime === t && styles.optionSelected]}
                  onPress={() => setWakeTime(t)}>
                  <Text
                    style={[
                      styles.optionText,
                      wakeTime === t && styles.optionTextSelected,
                    ]}>
                    {formatTimeDisplay(t)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Bedtime</Text>
            <View style={styles.optionRow}>
              {BED_OPTIONS.map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[styles.option, bedTime === t && styles.optionSelected]}
                  onPress={() => setBedTime(t)}>
                  <Text
                    style={[
                      styles.optionText,
                      bedTime === t && styles.optionTextSelected,
                    ]}>
                    {formatTimeDisplay(t)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        )}

        {currentStep === 'breaks' && (
          <Animated.View entering={FadeInRight.duration(300)} exiting={FadeOutLeft.duration(200)}>
            <Text style={styles.emoji}>☕</Text>
            <Text style={styles.title}>Break time between tasks</Text>
            <Text style={styles.subtitle}>
              How many minutes do you want between tasks?
            </Text>

            <View style={styles.optionRow}>
              {BREAK_OPTIONS.map((b) => (
                <TouchableOpacity
                  key={b}
                  style={[
                    styles.option,
                    styles.optionWide,
                    breakDuration === b && styles.optionSelected,
                  ]}
                  onPress={() => setBreakDuration(b)}>
                  <Text
                    style={[
                      styles.optionText,
                      breakDuration === b && styles.optionTextSelected,
                    ]}>
                    {b} min
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        )}

        {currentStep === 'checkin' && (
          <Animated.View entering={FadeInRight.duration(300)} exiting={FadeOutLeft.duration(200)}>
            <Text style={styles.emoji}>🎯</Text>
            <Text style={styles.title}>Check-in frequency</Text>
            <Text style={styles.subtitle}>
              While you're working on a task, we'll ask if you're still on track.
              How often?
            </Text>

            <View style={styles.optionRow}>
              {CHECKIN_OPTIONS.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[
                    styles.option,
                    styles.optionWide,
                    checkInInterval === c && styles.optionSelected,
                  ]}
                  onPress={() => setCheckInInterval(c)}>
                  <Text
                    style={[
                      styles.optionText,
                      checkInInterval === c && styles.optionTextSelected,
                    ]}>
                    Every {c}m
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        )}
      </ScrollView>

      {/* Navigation buttons */}
      <View style={styles.nav}>
        {step > 0 && (
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.nextButton, !canContinue() && styles.nextDisabled]}
          onPress={handleNext}
          disabled={!canContinue()}>
          <Text style={styles.nextText}>
            {step === STEPS.length - 1 ? "Let's Go!" : 'Next'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surfaceDark,
  },
  progress: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingTop: 60,
    paddingBottom: spacing.lg,
    gap: spacing.sm,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.surfaceMid,
  },
  dotActive: {
    backgroundColor: colors.calmBlue,
  },
  content: {
    flex: 1,
  },
  contentInner: {
    padding: spacing.xl,
  },
  emoji: {
    fontSize: 56,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.h1,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  label: {
    ...typography.h3,
    marginBottom: spacing.sm,
    marginTop: spacing.lg,
  },
  input: {
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    ...typography.body,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    textAlign: 'center',
    fontSize: 22,
  },
  optionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  option: {
    backgroundColor: colors.surfaceLight,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  optionWide: {
    paddingHorizontal: spacing.lg,
  },
  optionSelected: {
    backgroundColor: colors.calmBlue,
    borderColor: colors.calmBlueLight,
  },
  optionText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  optionTextSelected: {
    color: colors.textPrimary,
    fontWeight: '600',
  },
  nav: {
    flexDirection: 'row',
    padding: spacing.lg,
    gap: spacing.md,
  },
  backButton: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.textMuted,
  },
  backText: {
    ...typography.button,
    color: colors.textMuted,
  },
  nextButton: {
    flex: 1,
    backgroundColor: colors.calmBlue,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  nextDisabled: {
    opacity: 0.4,
  },
  nextText: {
    ...typography.button,
    color: colors.textPrimary,
  },
});
