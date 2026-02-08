import React from 'react';
import {StyleSheet, View, type ViewProps} from 'react-native';
import {colors, borderRadius} from '../theme/theme';

interface GlassCardProps extends ViewProps {
  children: React.ReactNode;
}

export function GlassCard({children, style, ...props}: GlassCardProps) {
  return (
    <View style={[styles.card, style]} {...props}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.glassBackground,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    borderRadius: borderRadius.lg,
    padding: 16,
    overflow: 'hidden',
  },
});
