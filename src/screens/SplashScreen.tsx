import React, {useEffect} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import {colors, typography, spacing} from '../theme/theme';
import {useAppStore} from '../store/useAppStore';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {RootStackParamList} from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

export function SplashScreen({navigation}: Props) {
  const hasCompletedOnboarding = useAppStore((s) => s.hasCompletedOnboarding);
  const hasHydrated = useAppStore((s) => s._hasHydrated);

  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.8);
  const taglineOpacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withTiming(1, {duration: 600, easing: Easing.out(Easing.quad)});
    scale.value = withSequence(
      withTiming(1.1, {duration: 400, easing: Easing.out(Easing.quad)}),
      withTiming(1, {duration: 200}),
    );
    taglineOpacity.value = withDelay(400, withTiming(1, {duration: 500}));
  }, [opacity, scale, taglineOpacity]);

  // Navigate once hydrated, or force after 3s safety timeout
  useEffect(() => {
    const navigate = () => {
      if (hasCompletedOnboarding) {
        navigation.replace('Main');
      } else {
        navigation.replace('Onboarding');
      }
    };

    if (hasHydrated) {
      const timer = setTimeout(navigate, 1800);
      return () => clearTimeout(timer);
    }

    // Safety: if hydration takes too long, go to onboarding
    const safety = setTimeout(() => {
      navigation.replace('Onboarding');
    }, 3000);
    return () => clearTimeout(safety);
  }, [hasHydrated, hasCompletedOnboarding, navigation]);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{scale: scale.value}],
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
  }));

  return (
    <View style={styles.container}>
      <Animated.View style={logoStyle}>
        <Text style={styles.emoji}>🧠</Text>
        <Text style={styles.title}>FocusDose</Text>
      </Animated.View>
      <Animated.View style={taglineStyle}>
        <Text style={styles.tagline}>Your daily dose of focus</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surfaceDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 72,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  tagline: {
    ...typography.body,
    color: colors.teal,
    marginTop: spacing.md,
  },
});
