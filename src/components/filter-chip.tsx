import { Pressable, StyleSheet, Text } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

interface FilterChipProps {
  label: string;
  emoji?: string;
  selected?: boolean;
  onPress: () => void;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

/** Chip pulsable para filtros de categoría y filtros rápidos. */
export function FilterChip({ label, emoji, selected = false, onPress, testID, style }: FilterChipProps) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.chipSelected,
        pressed && styles.pressed,
        style,
      ]}>
      <Text style={[styles.label, selected && styles.labelSelected]}>
        {emoji ? `${emoji} ` : ''}
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 9,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  chipSelected: {
    backgroundColor: Colors.text,
    borderColor: Colors.text,
  },
  label: {
    fontSize: 13.5,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  labelSelected: {
    color: Colors.white,
  },
  pressed: {
    opacity: 0.75,
  },
});
