import { useMemo } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import type { ReactElement } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import { RecipeCard } from '@/components/recipe-card';
import { Colors } from '@/constants/theme';
import type { Recipe } from '@/data/types';
import { useViewportWidth } from '@/hooks/use-viewport-width';

interface RecipeGridProps {
  recipes: readonly Recipe[];
  /** Cabecera de la lista (buscador, filtros, título...). Debe ser un elemento, no un componente. */
  header?: ReactElement | null;
  footer?: ReactElement | null;
  empty?: ReactElement | null;
  contentContainerStyle?: StyleProp<ViewStyle>;
  testID?: string;
}

const GAP = 14;
const MAX_CONTENT_WIDTH = 1120;

function RowSeparator() {
  return <View style={styles.rowSeparator} />;
}

/**
 * Cuadrícula responsive de recetas: 2 columnas en móvil/tablet pequeña,
 * 3 en tablet/escritorio mediano y 4 en pantallas grandes.
 */
export function RecipeGrid({
  recipes,
  header,
  footer,
  empty,
  contentContainerStyle,
  testID,
}: RecipeGridProps) {
  const width = useViewportWidth();

  const horizontalPadding = width >= 820 ? 28 : 18;
  const columns = width >= 1120 ? 4 : width >= 820 ? 3 : 2;

  const cardWidth = useMemo(() => {
    const available = Math.min(width, MAX_CONTENT_WIDTH) - horizontalPadding * 2;
    return Math.floor((available - GAP * (columns - 1)) / columns);
  }, [width, horizontalPadding, columns]);

  const emptyComponent = useMemo(
    () => (empty ? () => empty : undefined),
    [empty],
  );

  return (
    <FlatList
      // Al cambiar el número de columnas hay que remontar la lista para recalcular el layout.
      key={`recipe-grid-${columns}`}
      testID={testID}
      data={recipes}
      keyExtractor={(item) => item.id}
      numColumns={columns}
      renderItem={({ item }) => <RecipeCard recipe={item} width={cardWidth} />}
      columnWrapperStyle={styles.row}
      ItemSeparatorComponent={RowSeparator}
      ListHeaderComponent={header ?? undefined}
      ListFooterComponent={footer ?? undefined}
      ListEmptyComponent={emptyComponent}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      style={styles.list}
      contentContainerStyle={[
        styles.content,
        { paddingHorizontal: horizontalPadding, maxWidth: MAX_CONTENT_WIDTH },
        contentContainerStyle,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    width: '100%',
    alignSelf: 'center',
    paddingTop: 12,
    paddingBottom: 120,
  },
  row: {
    gap: GAP,
  },
  rowSeparator: {
    height: GAP,
  },
});
