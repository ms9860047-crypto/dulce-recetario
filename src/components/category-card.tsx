import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Category } from '@/constants/categories';
import { Colors, Fonts, Radius, Shadows } from '@/constants/theme';

interface CategoryCardProps {
  category: Category;
  count: number;
  onPress: () => void;
  width?: number;
}

/** Tarjeta de categoría con el degradado y el emoji propios de la categoría. */
export function CategoryCard({ category, count, onPress, width = 124 }: CategoryCardProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${category.name}: ${count} recetas`}
      style={({ pressed }) => [{ width }, styles.pressable, pressed && styles.pressed]}>
      <LinearGradient
        colors={category.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}>
        <View style={styles.bubbleLarge} />
        <View style={styles.bubbleSmall} />
        <Text style={styles.emoji}>{category.emoji}</Text>
        <View style={styles.textBlock}>
          <Text style={styles.name} numberOfLines={1}>
            {category.shortName}
          </Text>
          <Text style={styles.count}>{count} recetas</Text>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    borderRadius: Radius.lg,
    ...Shadows.card,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.97 }],
  },
  card: {
    height: 128,
    borderRadius: Radius.lg,
    padding: 13,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  bubbleLarge: {
    position: 'absolute',
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    top: -30,
    right: -24,
  },
  bubbleSmall: {
    position: 'absolute',
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    bottom: 26,
    right: 10,
  },
  emoji: {
    fontSize: 34,
    lineHeight: 42,
  },
  textBlock: {
    gap: 1,
  },
  name: {
    fontFamily: Fonts.serif,
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '700',
    color: Colors.text,
  },
  count: {
    fontSize: 11.5,
    fontWeight: '600',
    color: Colors.text,
    opacity: 0.72,
  },
});
