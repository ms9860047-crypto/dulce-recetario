import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import type { GenerateMetadataFunction, Metadata } from 'expo-router/server';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { EmojiTile } from '@/components/emoji-tile';
import { EmptyState } from '@/components/empty-state';
import { FavoriteButton } from '@/components/favorite-button';
import { RecipeCarousel } from '@/components/recipe-carousel';
import { getCategory } from '@/constants/categories';
import { Colors, Fonts, Radius, Shadows } from '@/constants/theme';
import { useCommunityRecipes } from '@/context/community-recipes';
import type { Recipe } from '@/data/types';
import { useScreenInsets } from '@/hooks/use-screen-insets';
import { parseLeadingQuantity, scaleIngredient, SCALE_FACTORS } from '@/utils/ingredients';
import {
  ALL_RECIPES,
  formatTime,
  getRecipeById,
  getRelatedRecipes,
  hasTag,
  isQuick,
  totalTime,
} from '@/utils/recipes';

const TAG_EMOJI: Record<string, string> = {
  'Sin horno': '❄️',
  Vegano: '🌱',
  'Sin gluten': '🌾',
  Rápida: '⚡',
  Clásico: '🏅',
  Navidad: '🎄',
  Fruta: '🍓',
  Infantil: '🧸',
  Desayuno: '☕',
  Latinos: '🌎',
  Merienda: '🧺',
  Horno: '🔥',
  Chocolate: '🍫',
  Fiesta: '🎉',
  Express: '⏱️',
  Cumpleaños: '🎂',
  'San Valentín': '💘',
  Otoño: '🍂',
  Frito: '🍳',
  Dulce: '🍬',
  Carnaval: '🎭',
  'Sin azúcar añadido': '🍃',
};

const HIGHLIGHT_TAGS = new Set(['Sin horno', 'Vegano', 'Sin gluten', 'Rápida']);

function getDisplayTags(recipe: Recipe): string[] {
  // "Rápida" es una etiqueta calculada (tiempo total ≤ 30 min), no se toma del datos.
  const ownTags = (recipe.tags ?? []).filter((tag) => tag !== 'Rápida');
  const special = ownTags.filter((tag) => HIGHLIGHT_TAGS.has(tag));
  const rest = ownTags.filter((tag) => !HIGHLIGHT_TAGS.has(tag));
  const ordered = [...(isQuick(recipe) ? ['Rápida'] : []), ...special, ...rest];
  return Array.from(new Set(ordered));
}

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Las líneas que terminan en ":" y no llevan cantidad (p. ej. "Para el glaseado:") son subtítulos. */
function isGroupHeader(line: string): boolean {
  return parseLeadingQuantity(line) === null && line.trim().endsWith(':');
}

function formatFactor(factor: number): string {
  return factor === 0.5 ? '½' : String(factor);
}

/** Copia al portapapeles con el método clásico (respaldo cuando falla la API moderna). */
function copyWithTextarea(text: string): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-1000px';
    textarea.style.left = '-1000px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function buildShareMessage(recipe: Recipe): string {
  const category = getCategory(recipe.category);
  const lines: string[] = [
    `🍰 ${recipe.name} — Dulce Recetario`,
    `${category.emoji} ${category.name}`,
    '',
    recipe.description,
    '',
    `⏱️ ${formatTime(totalTime(recipe))} · 🍽️ ${recipe.servings} porciones · 🎯 ${recipe.difficulty}`,
    '',
    'Ingredientes:',
    ...recipe.ingredients.map((line) => (isGroupHeader(line) ? `\n${line}` : `• ${line}`)),
    '',
    'Preparación:',
    ...recipe.steps.map((step, index) => `${index + 1}. ${step}`),
  ];
  if (recipe.tip) {
    lines.push('', `💡 Consejo: ${recipe.tip}`);
  }
  return lines.join('\n');
}

interface StatCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}

function StatCard({ icon, label, value }: StatCardProps) {
  return (
    <View style={styles.statCard}>
      <View style={styles.statIcon}>
        <Ionicons name={icon} size={17} color={Colors.primary} />
      </View>
      <View style={styles.statText}>
        <Text style={styles.statLabel}>{label}</Text>
        <Text style={styles.statValue}>{value}</Text>
      </View>
    </View>
  );
}

/**
 * Genera una página HTML estática por receta durante `expo export`
 * (necesario para el renderizado estático de la ruta dinámica [id]).
 */
export async function generateStaticParams(): Promise<Record<string, string>[]> {
  return [...ALL_RECIPES.map((recipe) => ({ id: recipe.id })), { id: 'receta-compartida' }];
}

/** Título y descripción propios de cada receta en el HTML estático. */
export const generateMetadata: GenerateMetadataFunction = (_request, params) => {
  const raw = params.id;
  const id = Array.isArray(raw) ? (raw[0] ?? '') : (raw ?? '');
  const recipe = getRecipeById(id);

  if (!recipe) {
    return {
      title:
        id === 'receta-compartida'
          ? 'Receta compartida · Dulce Recetario'
          : 'Receta no encontrada · Dulce Recetario',
      description:
        id === 'receta-compartida'
          ? 'Una receta publicada por la comunidad de Dulce Recetario.'
          : 'No encontramos esa receta. Explora las 143 recetas de postres caseros de Dulce Recetario.',
    };
  }

  const title = `${recipe.name} · Dulce Recetario`;
  const description = recipe.description;
  const metadata: Metadata = {
    title,
    description,
    openGraph: {
      title,
      description,
      siteName: 'Dulce Recetario',
      locale: 'es_ES',
      type: 'article',
    },
  };
  return metadata;
};

export default function RecetaScreen() {
  const params = useLocalSearchParams<{ id?: string; recipeId?: string }>();
  const { recipes, isLoading } = useCommunityRecipes();
  const id = firstParam(params.id);
  const recipeId = firstParam(params.recipeId);
  const recipe =
    id === 'receta-compartida'
      ? recipes.find((item) => item.id === recipeId)
      : getRecipeById(id);

  if (!recipe) {
    if (id === 'receta-compartida' && isLoading) {
      return (
        <View style={styles.notFoundBody}>
          <Text style={styles.notFoundMessage}>Cargando receta compartida...</Text>
        </View>
      );
    }
    return <RecetaNoEncontrada />;
  }

  // La `key` reinicia el ajuste de porciones, los ingredientes marcados y el
  // aviso de compartir si se navega de una receta a otra.
  return <RecetaDetalle key={recipe.id} recipe={recipe} />;
}

function RecetaNoEncontrada() {
  const insets = useScreenInsets(false);

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/recetas');
    }
  };

  return (
    <View
      testID="receta-not-found"
      style={[
        styles.screen,
        {
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
          paddingHorizontal: insets.horizontal,
        },
      ]}>
      <View style={styles.topBar}>
        <Pressable
          onPress={goBack}
          accessibilityRole="button"
          accessibilityLabel="Volver"
          style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </Pressable>
      </View>
      <View style={styles.notFoundBody}>
        <EmptyState
          emoji="🔍"
          title="Receta no encontrada"
          message="Puede que el enlace esté mal escrito o que esta receta ya no esté en el recetario. Prueba a buscar entre las 143 delicias disponibles."
          actionLabel="Ver todas las recetas"
          onAction={() => router.replace('/recetas')}
        />
      </View>
    </View>
  );
}

function RecetaDetalle({ recipe }: { recipe: Recipe }) {
  const insets = useScreenInsets(false);
  const [factorIndex, setFactorIndex] = useState(1);
  const [checked, setChecked] = useState<Set<number>>(() => new Set<number>());
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean } | null>(null);
  // En web, si el navegador bloquea el portapapeles, ofrecemos el texto para copiar a mano.
  const [manualCopy, setManualCopy] = useState<string | null>(null);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    },
    [],
  );

  const related = useMemo(() => getRelatedRecipes(recipe, 6), [recipe]);

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/recetas');
    }
  };

  const showFeedback = (text: string, ok = true) => {
    setFeedback({ text, ok });
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => setFeedback(null), 2600);
  };

  const category = getCategory(recipe.category);
  const factor = SCALE_FACTORS[factorIndex];
  const targetServings = Math.max(1, Math.round(recipe.servings * factor));
  const minutes = totalTime(recipe);
  const displayTags = getDisplayTags(recipe);
  const hasPrevFactor = factorIndex > 0;
  const hasNextFactor = factorIndex < SCALE_FACTORS.length - 1;

  const toggleChecked = (index: number) => {
    setChecked((current) => {
      const next = new Set(current);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  const handleShare = async () => {
    const message = buildShareMessage(recipe);
    if (Platform.OS === 'web') {
      const nav = globalThis.navigator as
        | { clipboard?: { writeText?: (text: string) => Promise<void> } }
        | undefined;
      let copied = false;
      try {
        if (nav?.clipboard?.writeText) {
          await nav.clipboard.writeText(message);
          copied = true;
        }
      } catch {
        // Sin permiso para la API de portapapeles: probamos el método clásico.
      }
      if (!copied) copied = copyWithTextarea(message);
      if (copied) {
        showFeedback('Receta copiada al portapapeles');
      } else {
        setManualCopy(message);
      }
      return;
    }
    try {
      await Share.share({ title: `${recipe.name} · Dulce Recetario`, message });
    } catch {
      showFeedback('No se pudo compartir la receta', false);
    }
  };

  const checkedCount = checked.size;

  return (
    <ScrollView
      testID="receta-scroll"
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top,
          paddingBottom: insets.bottom + 20,
          paddingHorizontal: insets.horizontal,
        },
      ]}
      showsVerticalScrollIndicator={false}>
      {/* Barra superior */}
      <View style={styles.topBar}>
        <Pressable
          testID="receta-back"
          onPress={goBack}
          accessibilityRole="button"
          accessibilityLabel="Volver"
          style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </Pressable>
        <View style={styles.topSpacer} />
        <Pressable
          testID="receta-share"
          onPress={handleShare}
          accessibilityRole="button"
          accessibilityLabel="Compartir receta"
          style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
          <Ionicons name="share-outline" size={21} color={Colors.text} />
        </Pressable>
        <FavoriteButton recipeId={recipe.id} size={22} />
      </View>

      {feedback ? (
        <View
          style={[styles.feedback, !feedback.ok && styles.feedbackError]}
          testID="share-feedback">
          <Ionicons
            name={feedback.ok ? 'checkmark-circle' : 'alert-circle'}
            size={17}
            color={feedback.ok ? Colors.success : Colors.danger}
          />
          <Text style={[styles.feedbackText, !feedback.ok && styles.feedbackTextError]}>
            {feedback.text}
          </Text>
        </View>
      ) : null}

      {/* Portada ilustrada */}
      <EmojiTile
        emoji={recipe.emoji}
        gradient={category.gradient}
        emojiSize={108}
        borderRadius={Radius.xl}
        style={styles.hero}
      />

      {/* Título y descripción */}
      <View style={styles.titleBlock}>
        <Pressable
          onPress={() =>
            router.push({ pathname: '/recetas', params: { categoria: category.id } })
          }
          accessibilityRole="button"
          accessibilityLabel={`Ver recetas de la categoría ${category.name}`}
          style={({ pressed }) => [styles.categoryPill, pressed && styles.pressed]}>
          <Text style={styles.categoryPillText}>
            {category.emoji} {category.name}
          </Text>
          <Ionicons name="chevron-forward" size={14} color={Colors.primaryDark} />
        </Pressable>
        <Text style={styles.title} testID="receta-nombre">
          {recipe.name}
        </Text>
        <Text style={styles.description}>{recipe.description}</Text>
        {displayTags.length > 0 && (
          <View style={styles.tagsRow}>
            {displayTags.map((tag) => (
              <View
                key={tag}
                style={[
                  styles.tagPill,
                  HIGHLIGHT_TAGS.has(tag) ? styles.tagPillHighlight : styles.tagPillNeutral,
                ]}>
                <Text
                  style={[
                    styles.tagText,
                    HIGHLIGHT_TAGS.has(tag) ? styles.tagTextHighlight : styles.tagTextNeutral,
                  ]}>
                  {TAG_EMOJI[tag] ?? '🍬'} {tag}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Datos rápidos */}
      <View style={styles.statsGrid}>
        <StatCard
          icon="timer-outline"
          label="Preparación"
          value={formatTime(recipe.prepTime)}
        />
        <StatCard
          icon="flame-outline"
          label="Cocción"
          value={recipe.cookTime > 0 ? formatTime(recipe.cookTime) : 'Sin cocción'}
        />
        {recipe.restTime && recipe.restTime > 0 ? (
          <StatCard icon="snow-outline" label="Reposo" value={formatTime(recipe.restTime)} />
        ) : null}
        <StatCard icon="time-outline" label="Tiempo total" value={formatTime(minutes)} />
        <StatCard
          icon="restaurant-outline"
          label="Porciones"
          value={`${recipe.servings} ${recipe.servings === 1 ? 'porción' : 'porciones'}`}
        />
        <StatCard icon="speedometer-outline" label="Dificultad" value={recipe.difficulty} />
      </View>

      {/* Ingredientes con ajuste de porciones */}
      <View style={styles.section}>
        <View style={styles.sectionTitleRow}>
          <Text style={styles.sectionTitle}>Ingredientes</Text>
          {checkedCount > 0 ? (
            <Pressable
              onPress={() => setChecked(new Set<number>())}
              accessibilityRole="button"
              accessibilityLabel="Desmarcar ingredientes"
              style={({ pressed }) => [styles.linkButton, pressed && styles.pressed]}>
              <Ionicons name="refresh-outline" size={14} color={Colors.textSecondary} />
              <Text style={styles.linkButtonText}>
                Desmarcar ({checkedCount})
              </Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.scalerCard}>
          <View style={styles.scalerInfo}>
            <Text style={styles.scalerLabel}>AJUSTAR CANTIDADES</Text>
            <Text style={styles.scalerValue} testID="scaler-servings">
              {targetServings} {targetServings === 1 ? 'porción' : 'porciones'}
            </Text>
            <Text style={styles.scalerBase}>
              Receta original: {recipe.servings} {recipe.servings === 1 ? 'porción' : 'porciones'}
              {factorIndex !== 1 ? ' · toca para volver' : ''}
            </Text>
          </View>
          <View style={styles.scalerControls}>
            <Pressable
              testID="scaler-minus"
              onPress={() => setFactorIndex((index) => Math.max(0, index - 1))}
              disabled={!hasPrevFactor}
              accessibilityRole="button"
              accessibilityLabel="Reducir porciones"
              style={({ pressed }) => [
                styles.scalerButton,
                !hasPrevFactor && styles.scalerButtonDisabled,
                pressed && hasPrevFactor && styles.pressed,
              ]}>
              <Ionicons
                name="remove"
                size={20}
                color={hasPrevFactor ? Colors.text : Colors.textMuted}
              />
            </Pressable>
            <Text style={styles.scalerFactor} testID="scaler-factor">
              ×{formatFactor(factor)}
            </Text>
            <Pressable
              testID="scaler-plus"
              onPress={() =>
                setFactorIndex((index) => Math.min(SCALE_FACTORS.length - 1, index + 1))
              }
              disabled={!hasNextFactor}
              accessibilityRole="button"
              accessibilityLabel="Aumentar porciones"
              style={({ pressed }) => [
                styles.scalerButton,
                !hasNextFactor && styles.scalerButtonDisabled,
                pressed && hasNextFactor && styles.pressed,
              ]}>
              <Ionicons name="add" size={20} color={hasNextFactor ? Colors.text : Colors.textMuted} />
            </Pressable>
          </View>
        </View>

        <View style={styles.ingredientsCard}>
          {recipe.ingredients.map((line, index) => {
            if (isGroupHeader(line)) {
              return (
                <Text key={`${index}-${line}`} style={styles.groupHeader}>
                  {line}
                </Text>
              );
            }
            const scaled = scaleIngredient(line, factor);
            const isChecked = checked.has(index);
            return (
              <Pressable
                key={`${index}-${line}`}
                testID={`ingrediente-${index}`}
                onPress={() => toggleChecked(index)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isChecked }}
                aria-checked={isChecked}
                accessibilityLabel={scaled}
                style={({ pressed }) => [
                  styles.ingredientRow,
                  pressed && styles.ingredientPressed,
                ]}>
                <Ionicons
                  name={isChecked ? 'checkbox' : 'square-outline'}
                  size={21}
                  color={isChecked ? Colors.primary : Colors.textMuted}
                />
                <Text style={[styles.ingredientText, isChecked && styles.ingredientTextChecked]}>
                  {scaled}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Preparación */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preparación</Text>
        <View style={styles.stepsCard}>
          {recipe.steps.map((step, index) => (
            <View key={index} style={styles.stepRow}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{index + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Consejo */}
      {recipe.tip ? (
        <View style={styles.tipCard} testID="receta-tip">
          <View style={styles.tipIcon}>
            <Text style={styles.tipEmoji}>💡</Text>
          </View>
          <View style={styles.tipBody}>
            <Text style={styles.tipTitle}>El consejo de la abuela</Text>
            <Text style={styles.tipText}>{recipe.tip}</Text>
          </View>
        </View>
      ) : null}

      {/* Recetas relacionadas */}
      {related.length > 0 && (
        <RecipeCarousel
          testID="receta-relacionadas"
          title="También te puede gustar"
          subtitle="De la misma categoría y sabores parecidos"
          recipes={related}
          actionLabel="Ver más"
          onAction={() =>
            router.push({ pathname: '/recetas', params: { categoria: category.id } })
          }
        />
      )}

      <Text style={styles.footer}>
        {hasTag(recipe, 'Vegano') ? '🌱 Receta vegana · ' : ''}
        {hasTag(recipe, 'Sin gluten') ? '🌾 Sin gluten · ' : ''}
        Dulce Recetario
      </Text>

      {/* Respaldo web: copiar manualmente cuando el navegador bloquea el portapapeles */}
      <Modal
        visible={manualCopy !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setManualCopy(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet} testID="share-manual">
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Comparte esta receta</Text>
              <Pressable
                onPress={() => setManualCopy(null)}
                accessibilityRole="button"
                accessibilityLabel="Cerrar"
                testID="share-manual-close"
                style={({ pressed }) => [styles.modalClose, pressed && styles.pressed]}>
                <Ionicons name="close" size={20} color={Colors.text} />
              </Pressable>
            </View>
            <Text style={styles.modalHint}>
              Tu navegador no permitió copiar automáticamente. Toca el texto y pégalo donde
              quieras enviarlo.
            </Text>
            <TextInput
              testID="share-manual-text"
              multiline
              value={manualCopy ?? ''}
              selectTextOnFocus
              style={styles.modalText}
              accessibilityLabel="Texto de la receta para copiar"
            />
            <Pressable
              onPress={() => setManualCopy(null)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.modalButton, pressed && styles.pressed]}>
              <Text style={styles.modalButtonText}>Cerrar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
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
    maxWidth: 900,
    alignSelf: 'center',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  topSpacer: {
    flex: 1,
  },
  iconButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    ...Shadows.card,
  },
  pressed: {
    opacity: 0.72,
    transform: [{ scale: 0.95 }],
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: Colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalSheet: {
    width: '100%',
    maxWidth: 520,
    maxHeight: '85%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: 18,
    gap: 12,
    ...Shadows.floating,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  modalTitle: {
    flex: 1,
    fontFamily: Fonts.serif,
    fontSize: 21,
    fontWeight: '700',
    color: Colors.text,
  },
  modalClose: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceMuted,
  },
  modalHint: {
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  modalText: {
    minHeight: 190,
    maxHeight: 300,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    padding: 12,
    fontSize: 13.5,
    lineHeight: 20,
    color: Colors.text,
    textAlignVertical: 'top',
  },
  modalButton: {
    alignSelf: 'flex-end',
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingHorizontal: 22,
    paddingVertical: 11,
  },
  modalButtonText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '800',
  },
  feedback: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    alignSelf: 'center',
    backgroundColor: Colors.successSoft,
    borderRadius: Radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginBottom: 12,
  },
  feedbackText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: Colors.success,
  },
  feedbackError: {
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  feedbackTextError: {
    color: Colors.danger,
  },
  hero: {
    height: 210,
  },
  titleBlock: {
    marginTop: 18,
    gap: 10,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    backgroundColor: Colors.primarySoft,
    paddingLeft: 12,
    paddingRight: 8,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  categoryPillText: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.primaryDark,
  },
  title: {
    fontFamily: Fonts.serif,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '700',
    color: Colors.text,
    letterSpacing: -0.6,
  },
  description: {
    fontSize: 15.5,
    lineHeight: 23,
    color: Colors.textSecondary,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  tagPill: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  tagPillHighlight: {
    backgroundColor: Colors.primarySoft,
    borderColor: 'rgba(214, 69, 107, 0.22)',
  },
  tagPillNeutral: {
    backgroundColor: Colors.surfaceMuted,
    borderColor: Colors.border,
  },
  tagText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  tagTextHighlight: {
    color: Colors.primaryDark,
  },
  tagTextNeutral: {
    color: Colors.textSecondary,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 20,
  },
  statCard: {
    flexGrow: 1,
    flexBasis: '46%',
    minWidth: 150,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    paddingVertical: 11,
    ...Shadows.card,
  },
  statIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primarySoft,
  },
  statText: {
    flex: 1,
    gap: 1,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
    color: Colors.textMuted,
    textTransform: 'uppercase',
  },
  statValue: {
    fontFamily: Fonts.serif,
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  section: {
    marginTop: 28,
    gap: 12,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  sectionTitle: {
    fontFamily: Fonts.serif,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
    color: Colors.text,
    letterSpacing: -0.3,
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  linkButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  scalerCard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    backgroundColor: Colors.surfaceWarm,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  scalerInfo: {
    flexShrink: 1,
    minWidth: 160,
    gap: 2,
  },
  scalerLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: Colors.accentDark,
  },
  scalerValue: {
    fontFamily: Fonts.serif,
    fontSize: 21,
    lineHeight: 27,
    fontWeight: '700',
    color: Colors.text,
  },
  scalerBase: {
    fontSize: 12.5,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  scalerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  scalerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  scalerButtonDisabled: {
    opacity: 0.45,
  },
  scalerFactor: {
    minWidth: 46,
    textAlign: 'center',
    fontFamily: Fonts.serif,
    fontSize: 19,
    fontWeight: '700',
    color: Colors.primary,
  },
  ingredientsCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    paddingVertical: 8,
    ...Shadows.card,
  },
  groupHeader: {
    fontFamily: Fonts.serif,
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primaryDark,
    marginTop: 10,
    marginBottom: 2,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceMuted,
  },
  ingredientPressed: {
    opacity: 0.65,
  },
  ingredientText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.text,
  },
  ingredientTextChecked: {
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
  },
  stepsCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
    gap: 16,
    ...Shadows.card,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    marginTop: 1,
  },
  stepNumberText: {
    color: Colors.white,
    fontSize: 13.5,
    fontWeight: '800',
  },
  stepText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 23,
    color: Colors.text,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginTop: 24,
    backgroundColor: Colors.accentSoft,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(232, 150, 58, 0.3)',
    padding: 16,
  },
  tipIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
  },
  tipEmoji: {
    fontSize: 20,
    lineHeight: 26,
  },
  tipBody: {
    flex: 1,
    gap: 4,
  },
  tipTitle: {
    fontFamily: Fonts.serif,
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
  },
  tipText: {
    fontSize: 14.5,
    lineHeight: 22,
    color: Colors.textSecondary,
  },
  footer: {
    marginTop: 30,
    textAlign: 'center',
    fontSize: 12.5,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  notFoundBody: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notFoundMessage: {
    fontSize: 15,
    color: Colors.textSecondary,
  },
});
