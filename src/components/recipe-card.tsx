import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

import { EmojiTile } from '@/components/emoji-tile';
import { FavoriteButton } from '@/components/favorite-button';
import { getCategory } from '@/constants/categories';
import { Colors, Fonts, Radius, Shadows, Spacing } from '@/constants/theme';
import type { Recipe } from '@/data/types';
import { formatTime, totalTime } from '@/utils/recipes';

type CardVariant = 'grid' | 'compact' | 'featured';

interface RecipeCardProps {
  recipe: Recipe;
  variant?: CardVariant;
  /** Ancho fijo para las variantes `grid` y `compact`. */
  width?: number;
  /** Etiqueta opcional en la esquina superior izquierda (p. ej. "Receta del día"). */
  badge?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Tarjeta de receta con su "foto" ilustrada (degradado + emoji), corazón de
 * favorito y datos rápidos. Al pulsar navega a la ficha de la receta.
 */
export function RecipeCard({
  recipe,
  variant = 'grid',
  width,
  badge,
  style,
}: RecipeCardProps) {
  const category = getCategory(recipe.category);
  const minutes = totalTime(recipe);

  const goToDetail = () => {
    if (recipe.origin === 'community') {
      router.push({
        pathname: '/receta/[id]',
        params: { id: 'receta-compartida', recipeId: recipe.id },
      });
      return;
    }
    router.push({ pathname: '/receta/[id]', params: { id: recipe.id } });
  };

  if (variant === 'compact') {
    return (
      <View style={[styles.wrapper, styles.compactWrapper, width != null && { width }, style]}>
        <Pressable
          onPress={goToDetail}
          accessibilityRole="button"
          accessibilityLabel={`${recipe.name}. ${formatTime(minutes)}. ${recipe.difficulty}.`}
          style={({ pressed }) => [styles.inner, pressed && styles.pressed]}>
          <EmojiTile
            emoji={recipe.emoji}
            gradient={category.gradient}
            emojiSize={40}
            style={styles.compactImage}
          />
          <View style={styles.compactBody}>
            <Text style={styles.compactCategory} numberOfLines={1}>
              {category.emoji} {category.shortName}
            </Text>
            <Text style={styles.compactName} numberOfLines={2}>
              {recipe.name}
            </Text>
            <View style={styles.metaRow}>
              <Ionicons name="time-outline" size={13} color={Colors.textSecondary} />
              <Text style={styles.compactMeta}>{formatTime(minutes)}</Text>
            </View>
          </View>
        </Pressable>
        <FavoriteButton recipeId={recipe.id} size={15} style={styles.compactHeart} />
      </View>
    );
  }

  if (variant === 'featured') {
    return (
      <View style={[styles.wrapper, styles.featuredWrapper, style]}>
        <Pressable
          onPress={goToDetail}
          accessibilityRole="button"
          accessibilityLabel={`${badge ? `${badge}: ` : ''}${recipe.name}. ${formatTime(minutes)}. ${recipe.difficulty}.`}
          style={({ pressed }) => [styles.inner, pressed && styles.pressed]}>
          <EmojiTile
            emoji={recipe.emoji}
            gradient={category.gradient}
            emojiSize={84}
            style={styles.featuredImage}
          />
          {badge ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          ) : null}
          <View style={styles.featuredBody}>
            <Text style={styles.featuredCategory}>
              {category.emoji} {category.name}
            </Text>
            <Text style={styles.featuredName}>{recipe.name}</Text>
            <Text style={styles.featuredDescription} numberOfLines={2}>
              {recipe.description}
            </Text>
            <View style={styles.featuredMetaRow}>
              <View style={styles.featuredPill}>
                <Ionicons name="time-outline" size={15} color={Colors.text} />
                <Text style={styles.featuredPillText}>{formatTime(minutes)}</Text>
              </View>
              <View style={styles.featuredPill}>
                <Ionicons name="speedometer-outline" size={15} color={Colors.text} />
                <Text style={styles.featuredPillText}>{recipe.difficulty}</Text>
              </View>
              <View style={styles.featuredPill}>
                <Ionicons name="people-outline" size={15} color={Colors.text} />
                <Text style={styles.featuredPillText}>
                  {recipe.servings} {recipe.servings === 1 ? 'porción' : 'porciones'}
                </Text>
              </View>
            </View>
          </View>
        </Pressable>
        <FavoriteButton recipeId={recipe.id} size={20} style={styles.featuredHeart} />
      </View>
    );
  }

  // Variante `grid` (por defecto).
  return (
    <View style={[styles.wrapper, { width }, style]}>
      <Pressable
        onPress={goToDetail}
        accessibilityRole="button"
        accessibilityLabel={`${recipe.name}. ${category.shortName}. ${formatTime(minutes)}.`}
        style={({ pressed }) => [styles.inner, pressed && styles.pressed]}>
        <EmojiTile
          emoji={recipe.emoji}
          gradient={category.gradient}
          emojiSize={52}
          style={styles.gridImage}
        />
        <View style={styles.gridBody}>
          <Text style={styles.gridCategory} numberOfLines={1}>
            {category.emoji} {category.shortName}
          </Text>
          <Text style={styles.gridName} numberOfLines={2}>
            {recipe.name}
          </Text>
          <View style={styles.metaRow}>
            <Ionicons name="time-outline" size={14} color={Colors.textSecondary} />
            <Text style={styles.gridMeta}>{formatTime(minutes)}</Text>
            <View style={styles.metaDot} />
            <Text style={styles.gridMeta}>{recipe.difficulty}</Text>
          </View>
        </View>
      </Pressable>
      <FavoriteButton recipeId={recipe.id} size={17} style={styles.gridHeart} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: Radius.lg,
    backgroundColor: Colors.surface,
    ...Shadows.card,
  },
  inner: {
    borderRadius: Radius.lg,
    backgroundColor: Colors.surface,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.985 }],
  },

  // --- Grid ---
  gridImage: {
    height: 116,
  },
  gridHeart: {
    position: 'absolute',
    top: Spacing.two + 2,
    right: Spacing.two + 2,
  },
  gridBody: {
    paddingHorizontal: Spacing.three,
    paddingTop: 12,
    paddingBottom: Spacing.three,
    gap: 4,
  },
  gridCategory: {
    fontSize: 11.5,
    fontWeight: '700',
    color: Colors.accentDark,
    letterSpacing: 0.2,
  },
  gridName: {
    fontFamily: Fonts.serif,
    fontSize: 16.5,
    lineHeight: 21,
    fontWeight: '700',
    color: Colors.text,
    minHeight: 42,
  },
  gridMeta: {
    fontSize: 12.5,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: Colors.textMuted,
    marginHorizontal: 2,
  },

  // --- Compacta (carruseles) ---
  compactWrapper: {
    width: 186,
  },
  compactImage: {
    height: 96,
  },
  compactHeart: {
    position: 'absolute',
    top: Spacing.two,
    right: Spacing.two,
  },
  compactBody: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 12,
    gap: 3,
  },
  compactCategory: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.accentDark,
  },
  compactName: {
    fontFamily: Fonts.serif,
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '700',
    color: Colors.text,
    minHeight: 38,
  },
  compactMeta: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '600',
  },

  // --- Destacada ---
  featuredWrapper: {
    borderRadius: Radius.xl,
    ...Shadows.floating,
  },
  featuredImage: {
    height: 190,
  },
  featuredHeart: {
    position: 'absolute',
    top: Spacing.three,
    right: Spacing.three,
  },
  badge: {
    position: 'absolute',
    top: Spacing.three,
    left: Spacing.three,
    backgroundColor: Colors.overlayLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.primaryDark,
    letterSpacing: 0.2,
  },
  featuredBody: {
    padding: Spacing.three + 2,
    gap: 6,
  },
  featuredCategory: {
    fontSize: 12.5,
    fontWeight: '700',
    color: Colors.accentDark,
  },
  featuredName: {
    fontFamily: Fonts.serif,
    fontSize: 25,
    lineHeight: 31,
    fontWeight: '700',
    color: Colors.text,
    letterSpacing: -0.3,
  },
  featuredDescription: {
    fontSize: 14.5,
    lineHeight: 21,
    color: Colors.textSecondary,
  },
  featuredMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    marginTop: 6,
  },
  featuredPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  featuredPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
  },
});
