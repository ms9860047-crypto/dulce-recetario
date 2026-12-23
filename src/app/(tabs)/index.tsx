import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { useMemo, useState, useSyncExternalStore } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { CategoryCard } from '@/components/category-card';
import { RecipeCard } from '@/components/recipe-card';
import { RecipeCarousel } from '@/components/recipe-carousel';
import { SearchBar } from '@/components/search-bar';
import { SectionHeader } from '@/components/section-header';
import { BUILD_DAY_KEY } from '@/constants/build-day';
import { CATEGORIES } from '@/constants/categories';
import type { CategoryId } from '@/constants/categories';
import { Colors, Fonts, MaxContentWidth, Radius, Shadows } from '@/constants/theme';
import { useCommunityRecipes } from '@/context/community-recipes';
import { useScreenInsets } from '@/hooks/use-screen-insets';
import {
  ALL_RECIPES,
  getDayKey,
  getQuickRecipes,
  getRecipeCountByCategory,
  getRecipeOfTheDayForDay,
  getRecipesByTag,
  getRandomRecipes,
  totalTime,
} from '@/utils/recipes';

const CATEGORY_COUNTS = getRecipeCountByCategory();
const QUICK_RECIPES = [...getQuickRecipes()]
  .sort((a, b) => totalTime(a) - totalTime(b))
  .slice(0, 10);
const QUICK_TOTAL = getQuickRecipes().length;
const NO_OVEN_RECIPES = getRecipesByTag('Sin horno').slice(0, 10);
const NO_OVEN_TOTAL = getRecipesByTag('Sin horno').length;
const VEGAN_RECIPES = getRecipesByTag('Vegano').slice(0, 10);
const VEGAN_TOTAL = getRecipesByTag('Vegano').length;

const SUGGESTIONS = ['chocolate', 'fresa', 'limón', 'vegano'];

const HOME_TITLE = 'Dulce Recetario · 143 recetas de postres caseros';
const HOME_DESCRIPTION =
  '143 recetas de postres fáciles y caseros: pasteles, tartas, galletas, chocolate, helados, postres sin horno y veganos, con ingredientes, pasos y consejos.';

/** Metadatos del HTML estático de la página de inicio. */
export function generateMetadata(): Metadata {
  return {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    applicationName: 'Dulce Recetario',
    openGraph: {
      title: HOME_TITLE,
      description: HOME_DESCRIPTION,
      siteName: 'Dulce Recetario',
      locale: 'es_ES',
      type: 'website',
    },
  };
}

// El día solo cambia al recargar; no hace falta suscribirse a nada.
const subscribeDay = () => () => {};
const getClientDayKey = () => getDayKey();
// En el HTML prerrenderizado se usa el día de compilación; tras hidratar pasa al día real.
const getServerDayKey = () => BUILD_DAY_KEY;

export default function HomeScreen() {
  const insets = useScreenInsets(true);
  const { recipes: communityRecipes } = useCommunityRecipes();
  const [query, setQuery] = useState('');
  const dayKey = useSyncExternalStore(subscribeDay, getClientDayKey, getServerDayKey);
  const featured = useMemo(() => getRecipeOfTheDayForDay(dayKey), [dayKey]);
  const isWeb = Platform.OS === 'web';

  const submitSearch = () => {
    const term = query.trim();
    router.push(term ? { pathname: '/recetas', params: { q: term } } : '/recetas');
  };

  const openRandom = () => {
    const [random] = getRandomRecipes(1);
    if (random) {
      router.push({ pathname: '/receta/[id]', params: { id: random.id } });
    }
  };

  const openCategory = (categoryId: CategoryId) => {
    router.push({ pathname: '/recetas', params: { categoria: categoryId } });
  };

  const openFilter = (filtro: 'rapidas' | 'sin-horno' | 'veganas') => {
    router.push({ pathname: '/recetas', params: { filtro } });
  };

  const openSearch = (term: string) => {
    router.push({ pathname: '/recetas', params: { q: term } });
  };

  const categoryCards = CATEGORIES.map((category) => (
    <CategoryCard
      key={category.id}
      category={category}
      count={
        CATEGORY_COUNTS[category.id] +
        communityRecipes.filter((recipe) => recipe.category === category.id).length
      }
      onPress={() => openCategory(category.id)}
    />
  ));

  return (
    <ScrollView
      testID="home-scroll"
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top,
          paddingBottom: insets.bottom + 16,
          paddingHorizontal: insets.horizontal,
          maxWidth: MaxContentWidth,
        },
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled">
      {/* Cabecera */}
      <View style={styles.header}>
        <Text style={styles.eyebrow}>TU RECETARIO DE POSTRES</Text>
        <Text style={styles.brand}>Dulce Recetario</Text>
        <Text style={styles.tagline}>
          {ALL_RECIPES.length + communityRecipes.length} recetas caseras para endulzar desayunos,
          meriendas y celebraciones.
        </Text>
      </View>

      {/* Buscador + receta al azar */}
      <View style={styles.searchRow}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          onSubmit={submitSearch}
          placeholder="¿Qué postre se te antoja hoy?"
          style={styles.searchBar}
          testID="home-search"
        />
        <Pressable
          onPress={openRandom}
          accessibilityRole="button"
          accessibilityLabel="Sorpréndeme con una receta al azar"
          style={({ pressed }) => [styles.randomButton, pressed && styles.randomPressed]}>
          <Ionicons name="dice-outline" size={24} color={Colors.white} />
        </Pressable>
      </View>

      <View style={styles.suggestionsRow}>
        <Text style={styles.suggestionsLabel}>Prueba con:</Text>
        {SUGGESTIONS.map((term) => (
          <Pressable
            key={term}
            onPress={() => openSearch(term)}
            accessibilityRole="button"
            accessibilityLabel={`Buscar ${term}`}
            style={({ pressed }) => [styles.suggestionChip, pressed && styles.suggestionPressed]}>
            <Text style={styles.suggestionText}>{term}</Text>
          </Pressable>
        ))}
      </View>

      {/* Receta del día */}
      <View style={styles.section}>
        <SectionHeader
          title="Receta del día"
          subtitle="Una idea distinta cada mañana para estrenar el delantal"
        />
        <RecipeCard
          recipe={featured}
          variant="featured"
          badge="✨ Receta del día"
          style={styles.featuredCard}
        />
      </View>

      {/* Categorías */}
      <View style={styles.section}>
        <SectionHeader
          title="Explora por categoría"
          subtitle={`${CATEGORIES.length} categorías para todos los gustos`}
          actionLabel="Ver todas"
          onAction={() => router.push('/recetas')}
        />
        {isWeb ? (
          <View style={styles.categoryWrap}>{categoryCards}</View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScroll}>
            {categoryCards}
          </ScrollView>
        )}
      </View>

      {communityRecipes.length > 0 ? (
        <RecipeCarousel
          testID="carousel-comunidad"
          title="Recetas de la comunidad"
          subtitle={`${communityRecipes.length} recetas creadas con ayuda de IA y compartidas por todos`}
          recipes={communityRecipes.slice(0, 10)}
          actionLabel="Ver todas"
          onAction={() => router.push('/recetas')}
        />
      ) : null}

      {/* Carruseles de recetas */}
      <RecipeCarousel
        testID="carousel-rapidas"
        title="Rápidas y deliciosas"
        subtitle={`Listas en 30 minutos o menos · ${QUICK_TOTAL} recetas`}
        recipes={QUICK_RECIPES}
        actionLabel="Ver todas"
        onAction={() => openFilter('rapidas')}
      />

      <RecipeCarousel
        testID="carousel-sin-horno"
        title="Sin encender el horno"
        subtitle={`De la nevera o la sartén directos a la mesa · ${NO_OVEN_TOTAL} recetas`}
        recipes={NO_OVEN_RECIPES}
        actionLabel="Ver todas"
        onAction={() => openFilter('sin-horno')}
      />

      <RecipeCarousel
        testID="carousel-veganas"
        title="Caprichos veganos"
        subtitle={`Sin ingredientes de origen animal · ${VEGAN_TOTAL} recetas`}
        recipes={VEGAN_RECIPES}
        actionLabel="Ver todas"
        onAction={() => openFilter('veganas')}
      />

      <Text style={styles.footer}>Hecho con cariño y mucho azúcar · Dulce Recetario</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    gap: 5,
    marginBottom: 18,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.4,
    color: Colors.accentDark,
  },
  brand: {
    fontFamily: Fonts.serif,
    fontSize: 36,
    lineHeight: 42,
    fontWeight: '700',
    color: Colors.text,
    letterSpacing: -0.6,
  },
  tagline: {
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textSecondary,
    maxWidth: 520,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchBar: {
    flex: 1,
  },
  randomButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    ...Shadows.card,
  },
  randomPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.95 }],
  },
  suggestionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  suggestionsLabel: {
    fontSize: 13,
    color: Colors.textMuted,
    fontWeight: '600',
    marginRight: 2,
  },
  suggestionChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primarySoft,
  },
  suggestionPressed: {
    opacity: 0.7,
  },
  suggestionText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  section: {
    marginTop: 28,
  },
  featuredCard: {
    marginTop: 12,
  },
  categoryWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 12,
    paddingTop: 4,
    paddingBottom: 6,
  },
  categoryScroll: {
    gap: 12,
    paddingTop: 10,
    paddingBottom: 12,
    paddingHorizontal: 2,
  },
  footer: {
    marginTop: 34,
    textAlign: 'center',
    fontSize: 12.5,
    color: Colors.textMuted,
    fontWeight: '600',
  },
});
