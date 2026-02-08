import React, {useRef} from 'react';
import {
  Animated,
  PanResponder,
  StyleSheet,
  View,
  Text,
  Dimensions,
} from 'react-native';
import {colors, spacing, borderRadius} from '../theme/theme';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.3;

interface SwipeableRowProps {
  children: React.ReactNode;
  onSwipe: () => void;
}

export function SwipeableRow({children, onSwipe}: SwipeableRowProps) {
  const translateX = useRef(new Animated.Value(0)).current;

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) =>
        Math.abs(gestureState.dx) > 10 && Math.abs(gestureState.dx) > Math.abs(gestureState.dy),
      onPanResponderMove: (_, gestureState) => {
        translateX.setValue(gestureState.dx);
      },
      onPanResponderRelease: (_, gestureState) => {
        if (Math.abs(gestureState.dx) > SWIPE_THRESHOLD) {
          const direction = gestureState.dx > 0 ? SCREEN_WIDTH : -SCREEN_WIDTH;
          Animated.timing(translateX, {
            toValue: direction,
            duration: 200,
            useNativeDriver: true,
          }).start(() => onSwipe());
        } else {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
            bounciness: 8,
          }).start();
        }
      },
    }),
  ).current;

  const opacity = translateX.interpolate({
    inputRange: [-SWIPE_THRESHOLD, 0, SWIPE_THRESHOLD],
    outputRange: [0.5, 1, 0.5],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.container}>
      {/* Background hint */}
      <View style={styles.background}>
        <Text style={styles.dismissText}>Dismiss</Text>
      </View>
      <Animated.View
        style={[{transform: [{translateX}], opacity}]}
        {...panResponder.panHandlers}>
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.errorRed,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.sm,
  },
  dismissText: {
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 14,
    letterSpacing: 0.5,
  },
});
