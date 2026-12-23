import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { RecipeGrid } from '@/components/recipe-grid';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useCommunityRecipes } from '@/context/community-recipes';
import { useFavorites } from '@/context/favorites';
import type { Recipe } from '@/data/types';
import { useScreenInsets } from '@/hooks/use-screen-insets';
import { getRecipeById } from '@/utils/recipes';

export function generateMetadata(): Metadata {
  return {
    title: 'Mis favoritos · Dulce Recetario',
    description: 'Tus recetas de postres guardadas en Dulce Recetario.',
  };
}

export default function FavoritosScreen() {
  const insets = useScreenInsets(true);
  const { favorites, isReady, clearFavorites } = useFavorites();
  const { recipes: communityRecipes } = useCommunityRecipes();
  // Guardamos la "foto" de los favoritos para la que se pidió confirmación: si la
  // lista cambia (se añade o se quita una receta), la confirmación se cancela sola.
  const favoritesKey = favorites.join('|');
  const [confirmingKey, setConfirmingKey] = useState<string | null>(null);
  const confirming = confirmingKey !== null && confirmingKey === favoritesKey;

  const recipes = useMemo(
    () =>
      favorites
        .map((id) => getRecipeById(id) ?? communityRecipes.find((recipe) => recipe.id === id))
        .filter((recipe): recipe is Recipe => Boolean(recipe)),
    [favorites, communityRecipes],
  );

  const handleClear = () => {
    if (!confirming) {
      setConfirmingKey(favoritesKey);
      return;
    }
    clearFavorites();
    setConfirmingKey(null);
  };

  const header = (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <View style={styles.titleRow}>
        <View style={styles.titleBlock}>
          <Text style={styles.eyebrow}>TU COLECCIÓN</Text>
          <Text style={styles.title}>Favoritos</Text>
          <Text style={styles.subtitle}>
            {recipes.length === 0
              ? 'Guarda aquí las recetas que quieras repetir.'
              : `${recipes.length} ${recipes.length === 1 ? 'receta guardada' : 'recetas guardadas'} para volver a cocinar cuando quieras.`}
          </Text>
        </View>
        {recipes.length > 0 && (
          <Pressable
            onPress={handleClear}
            accessibilityRole="button"
            accessibilityLabel={confirming ? 'Confirmar y vaciar favoritos' : 'Vaciar favoritos'}
            testID="clear-favorites"
            style={({ pressed }) => [
              styles.clearButton,
              confirming && styles.clearButtonConfirm,
              pressed && styles.pressed,
            ]}>
            <Ionicons
              name={confirming ? 'alert-circle-outline' : 'trash-outline'}
              size={15}
              color={confirming ? Colors.white : Colors.primary}
            />
            <Text style={[styles.clearText, confirming && styles.clearTextConfirm]}>
              {confirming ? '¿Seguro?' : 'Vaciar'}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );

  return (
    <RecipeGrid
      testID="grid-favoritos"
      recipes={recipes}
      header={header}
      empty={
        isReady ? (
          <EmptyState
            emoji="💝"
            title="Aún no tienes favoritos"
            message="Pulsa el corazón de cualquier receta y aparecerá aquí, lista para cuando quieras cocinarla."
            actionLabel="Explorar recetas"
            onAction={() => router.push('/recetas')}
            style={styles.empty}
          />
        ) : null
      }
    />
  );
}

const styles = StyleSheet.create({
  header: {
    paddingBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  titleBlock: {
    flex: 1,
    gap: 4,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.4,
    color: Colors.accentDark,
  },
  title: {
    fontFamily: Fonts.serif,
    fontSize: 36,
    lineHeight: 42,
    fontWeight: '700',
    color: Colors.text,
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textSecondary,
    maxWidth: 560,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primarySoft,
    marginBottom: 3,
  },
  clearButtonConfirm: {
    backgroundColor: Colors.primary,
  },
  clearText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: Colors.primary,
  },
  clearTextConfirm: {
    color: Colors.white,
  },
  pressed: {
    opacity: 0.75,
  },
  empty: {
    marginTop: Spacing.four,
  },
});
