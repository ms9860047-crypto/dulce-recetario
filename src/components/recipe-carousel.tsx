import { Ionicons } from '@expo/vector-icons';
import { useCallback, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeScrollEvent, NativeSyntheticEvent, ScrollViewInstance } from 'react-native';

import { RecipeCard } from '@/components/recipe-card';
import { SectionHeader } from '@/components/section-header';
import { Colors, Fonts, Shadows, Spacing } from '@/constants/theme';
import type { Recipe } from '@/data/types';

interface RecipeCarouselProps {
  title: string;
  subtitle?: string;
  recipes: readonly Recipe[];
  actionLabel?: string;
  onAction?: () => void;
  emptyMessage?: string;
  testID?: string;
}

const CARD_WIDTH = 186;
const CARD_GAP = 14;
const SCROLL_STEP = CARD_WIDTH * 2 + CARD_GAP * 2;

interface ArrowState {
  prev: boolean;
  next: boolean;
}

interface ArrowButtonProps {
  direction: 'back' | 'forward';
  disabled: boolean;
  onPress: () => void;
}

function ArrowButton({ direction, disabled, onPress }: ArrowButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={direction === 'back' ? 'Ver recetas anteriores' : 'Ver más recetas'}
      style={({ pressed }) => [
        styles.arrow,
        disabled && styles.arrowDisabled,
        pressed && !disabled && styles.arrowPressed,
      ]}>
      <Ionicons
        name={direction === 'back' ? 'chevron-back' : 'chevron-forward'}
        size={18}
        color={disabled ? Colors.textMuted : Colors.text}
      />
    </Pressable>
  );
}

/**
 * Carrusel horizontal de recetas. En web incluye flechas para recorrerlo con
 * el ratón; en móvil se desliza con el dedo. Mantiene las tarjetas compactas.
 */
export function RecipeCarousel({
  title,
  subtitle,
  recipes,
  actionLabel,
  onAction,
  emptyMessage = 'Pronto añadiremos más recetas aquí.',
  testID,
}: RecipeCarouselProps) {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const offsetRef = useRef(0);
  const contentWidthRef = useRef(0);
  const layoutWidthRef = useRef(0);
  const [arrows, setArrows] = useState<ArrowState>({ prev: false, next: false });

  const isWeb = Platform.OS === 'web';
  const canScroll = recipes.length > 1;
  const showArrows = isWeb && canScroll;

  const updateArrows = useCallback(() => {
    const max = Math.max(0, contentWidthRef.current - layoutWidthRef.current);
    const prev = offsetRef.current > 4;
    const next = offsetRef.current < max - 4;
    setArrows((current) =>
      current.prev === prev && current.next === next ? current : { prev, next },
    );
  }, []);

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      offsetRef.current = event.nativeEvent.contentOffset.x;
      updateArrows();
    },
    [updateArrows],
  );

  const scrollBy = (direction: 1 | -1) => {
    const max = Math.max(0, contentWidthRef.current - layoutWidthRef.current);
    const target = Math.min(max, Math.max(0, offsetRef.current + direction * SCROLL_STEP));
    offsetRef.current = target;
    updateArrows();
    scrollRef.current?.scrollTo({ x: target, animated: true });
  };

  return (
    <View style={styles.section} testID={testID}>
      {showArrows ? (
        <View style={styles.webHeader}>
          <View style={styles.headerText}>
            <Text style={styles.title}>{title}</Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
          <View style={styles.headerActions}>
            {actionLabel && onAction ? (
              <Pressable
                onPress={onAction}
                accessibilityRole="button"
                accessibilityLabel={actionLabel}
                style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}>
                <Text style={styles.actionText}>{actionLabel}</Text>
                <Ionicons name="chevron-forward" size={15} color={Colors.primary} />
              </Pressable>
            ) : null}
            <View style={styles.arrows}>
              <ArrowButton
                direction="back"
                disabled={!arrows.prev}
                onPress={() => scrollBy(-1)}
              />
              <ArrowButton
                direction="forward"
                disabled={!arrows.next}
                onPress={() => scrollBy(1)}
              />
            </View>
          </View>
        </View>
      ) : (
        <SectionHeader
          title={title}
          subtitle={subtitle}
          actionLabel={actionLabel}
          onAction={onAction}
        />
      )}

      {recipes.length === 0 ? (
        <Text style={styles.empty}>{emptyMessage}</Text>
      ) : (
        <ScrollView
          ref={scrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={64}
          onContentSizeChange={(w) => {
            contentWidthRef.current = w;
            updateArrows();
          }}
          onLayout={(event) => {
            layoutWidthRef.current = event.nativeEvent.layout.width;
            updateArrows();
          }}
          contentContainerStyle={styles.content}>
          {recipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              variant="compact"
              width={CARD_WIDTH}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 28,
  },
  webHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: Spacing.three,
    marginBottom: 4,
  },
  headerText: {
    flex: 1,
    gap: 3,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  title: {
    fontFamily: Fonts.serif,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
    color: Colors.text,
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 13.5,
    lineHeight: 19,
    color: Colors.textSecondary,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: Spacing.one,
    paddingLeft: Spacing.two,
  },
  actionText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: Colors.primary,
  },
  actionPressed: {
    opacity: 0.6,
  },
  arrows: {
    flexDirection: 'row',
    gap: 8,
  },
  arrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    ...Shadows.card,
  },
  arrowDisabled: {
    opacity: 0.45,
  },
  arrowPressed: {
    backgroundColor: Colors.surfaceMuted,
    transform: [{ scale: 0.95 }],
  },
  content: {
    gap: CARD_GAP,
    paddingTop: 8,
    paddingBottom: 16,
    paddingHorizontal: 2,
  },
  empty: {
    marginTop: Spacing.three,
    fontSize: 14,
    color: Colors.textSecondary,
  },
});
