import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { FilterChip } from '@/components/filter-chip';
import { RecipeGrid } from '@/components/recipe-grid';
import { SearchBar } from '@/components/search-bar';
import { CATEGORIES, isCategoryId } from '@/constants/categories';
import type { CategoryId } from '@/constants/categories';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { useScreenInsets } from '@/hooks/use-screen-insets';
import { ALL_RECIPES, countActiveFilters, filterRecipes } from '@/utils/recipes';

type QuickFilter = 'rapidas' | 'sin-horno' | 'veganas' | 'sin-gluten';

const QUICK_FILTERS: readonly { id: QuickFilter; label: string; emoji: string }[] = [
  { id: 'rapidas', label: 'Rápidas', emoji: '⚡' },
  { id: 'sin-horno', label: 'Sin horno', emoji: '❄️' },
  { id: 'veganas', label: 'Veganas', emoji: '🌱' },
  { id: 'sin-gluten', label: 'Sin gluten', emoji: '🌾' },
];

const INITIAL_QUICK: Record<QuickFilter, boolean> = {
  rapidas: false,
  'sin-horno': false,
  veganas: false,
  'sin-gluten': false,
};

function firstParam(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function quickStateFromParams(filtro: string | undefined): Record<QuickFilter, boolean> {
  return {
    rapidas: filtro === 'rapidas',
    'sin-horno': filtro === 'sin-horno',
    veganas: filtro === 'veganas',
    'sin-gluten': filtro === 'sin-gluten',
  };
}

/** Metadatos del HTML estático del recetario. */
export function generateMetadata(): Metadata {
  const title = 'Todas las recetas · Dulce Recetario';
  const description =
    'Explora las 143 recetas de postres de Dulce Recetario: busca por ingrediente o nombre, filtra por categoría y descubre postres rápidos, sin horno, veganos y sin gluten.';
  return {
    title,
    description,
    openGraph: { title, description, siteName: 'Dulce Recetario', locale: 'es_ES', type: 'website' },
  };
}

export default function RecetasScreen() {
  const params = useLocalSearchParams<{ categoria?: string; q?: string; filtro?: string }>();
  const paramCategoria = firstParam(params.categoria);
  const paramQ = firstParam(params.q);
  const paramFiltro = firstParam(params.filtro);

  // Al llegar desde Inicio (categoría, búsqueda o filtro) o desde la barra de
  // pestañas cambian los parámetros de la ruta. Usamos una `key` para reiniciar
  // el estado de filtros con los nuevos valores de partida.
  const instanceKey = `${paramQ ?? ''}|${paramCategoria ?? ''}|${paramFiltro ?? ''}`;

  return (
    <RecetasContent
      key={instanceKey}
      initialQuery={paramQ ?? ''}
      initialCategory={isCategoryId(paramCategoria) ? paramCategoria : null}
      initialQuick={quickStateFromParams(paramFiltro)}
    />
  );
}

interface RecetasContentProps {
  initialQuery: string;
  initialCategory: CategoryId | null;
  initialQuick: Record<QuickFilter, boolean>;
}

function RecetasContent({ initialQuery, initialCategory, initialQuick }: RecetasContentProps) {
  const insets = useScreenInsets(true);
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<CategoryId | null>(initialCategory);
  const [quickFilters, setQuickFilters] =
    useState<Record<QuickFilter, boolean>>(initialQuick);

  const filtered = useMemo(
    () =>
      filterRecipes(ALL_RECIPES, query, {
        category,
        quick: quickFilters.rapidas,
        noOven: quickFilters['sin-horno'],
        vegan: quickFilters.veganas,
        glutenFree: quickFilters['sin-gluten'],
      }),
    [query, category, quickFilters],
  );

  const activeCount =
    countActiveFilters({
      category,
      quick: quickFilters.rapidas,
      noOven: quickFilters['sin-horno'],
      vegan: quickFilters.veganas,
      glutenFree: quickFilters['sin-gluten'],
    }) + (query.trim() ? 1 : 0);

  const toggleQuick = (id: QuickFilter) => {
    setQuickFilters((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const clearAll = () => {
    setQuery('');
    setCategory(null);
    setQuickFilters(INITIAL_QUICK);
  };

  const chips = (
    <>
      <FilterChip
        label={`Todas (${ALL_RECIPES.length})`}
        selected={category === null}
        onPress={() => setCategory(null)}
        testID="chip-todas"
      />
      {CATEGORIES.map((cat) => (
        <FilterChip
          key={cat.id}
          emoji={cat.emoji}
          label={cat.shortName}
          selected={category === cat.id}
          onPress={() => setCategory(category === cat.id ? null : cat.id)}
          testID={`chip-${cat.id}`}
        />
      ))}
    </>
  );

  const header = (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <View style={styles.titleBlock}>
        <Text style={styles.eyebrow}>EL RECETARIO COMPLETO</Text>
        <Text style={styles.title}>Recetas</Text>
        <Text style={styles.subtitle}>
          {ALL_RECIPES.length} postres ordenados por categorías, antojos y tiempo disponible.
        </Text>
      </View>

      <SearchBar
        value={query}
        onChangeText={setQuery}
        placeholder="Busca por nombre, ingrediente o etiqueta..."
        testID="recetas-search"
      />

      <View style={styles.filterGroup}>
        <Text style={styles.filterLabel}>Categorías</Text>
        {Platform.OS === 'web' ? (
          <View style={styles.chipsWrap}>{chips}</View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsScroll}
            keyboardShouldPersistTaps="handled">
            {chips}
          </ScrollView>
        )}
      </View>

      <View style={styles.filterGroup}>
        <Text style={styles.filterLabel}>Filtros rápidos</Text>
        <View style={styles.chipsWrap}>
          {QUICK_FILTERS.map((filter) => (
            <FilterChip
              key={filter.id}
              emoji={filter.emoji}
              label={filter.label}
              selected={quickFilters[filter.id]}
              onPress={() => toggleQuick(filter.id)}
              testID={`quick-${filter.id}`}
            />
          ))}
        </View>
      </View>

      <View style={styles.resultRow}>
        <Text style={styles.resultText} testID="result-count">
          <Text style={styles.resultStrong}>{filtered.length}</Text>{' '}
          {filtered.length === 1 ? 'receta encontrada' : 'recetas encontradas'}
        </Text>
        {activeCount > 0 && (
          <Pressable
            onPress={clearAll}
            accessibilityRole="button"
            accessibilityLabel="Limpiar todos los filtros"
            testID="clear-filters"
            style={({ pressed }) => [styles.clearButton, pressed && styles.pressed]}>
            <Ionicons name="close-circle" size={16} color={Colors.primary} />
            <Text style={styles.clearText}>Limpiar filtros</Text>
          </Pressable>
        )}
      </View>
    </View>
  );

  return (
    <RecipeGrid
      testID="grid-recetas"
      recipes={filtered}
      header={header}
      empty={
        <EmptyState
          emoji="🔍"
          title="No hay recetas con esos filtros"
          message="Prueba con otra palabra, elige una categoría distinta o quita algún filtro para ver más opciones."
          actionLabel="Limpiar filtros"
          onAction={clearAll}
          style={styles.empty}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  header: {
    paddingBottom: 6,
    gap: 14,
  },
  titleBlock: {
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
  filterGroup: {
    gap: 8,
  },
  filterLabel: {
    fontSize: 12.5,
    fontWeight: '800',
    letterSpacing: 0.6,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chipsScroll: {
    gap: 8,
    paddingVertical: 2,
    paddingRight: 16,
  },
  resultRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 2,
    paddingTop: 4,
  },
  resultText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  resultStrong: {
    color: Colors.text,
    fontWeight: '800',
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primarySoft,
  },
  clearText: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.primary,
  },
  pressed: {
    opacity: 0.7,
  },
  empty: {
    marginTop: Spacing.four,
  },
});
