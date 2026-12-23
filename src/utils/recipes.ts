import { CATEGORIES, getCategory } from '@/constants/categories';
import type { CategoryId } from '@/constants/categories';
import { bebidas } from '@/data/recipes/bebidas';
import { chocolate } from '@/data/recipes/chocolate';
import { cuchara } from '@/data/recipes/cuchara';
import { cupcakes } from '@/data/recipes/cupcakes';
import { fritos } from '@/data/recipes/fritos';
import { frutas } from '@/data/recipes/frutas';
import { galletas } from '@/data/recipes/galletas';
import { helados } from '@/data/recipes/helados';
import { latinos } from '@/data/recipes/latinos';
import { panaderia } from '@/data/recipes/panaderia';
import { pasteles } from '@/data/recipes/pasteles';
import { sinHorno } from '@/data/recipes/sin-horno';
import { tartas } from '@/data/recipes/tartas';
import { veganos } from '@/data/recipes/veganos';
import type { Recipe } from '@/data/types';

/** Todas las recetas del recetario, agrupadas por categoría en el orden de `CATEGORIES`. */
export const ALL_RECIPES: Recipe[] = [
  ...pasteles,
  ...tartas,
  ...galletas,
  ...chocolate,
  ...cuchara,
  ...helados,
  ...panaderia,
  ...fritos,
  ...cupcakes,
  ...frutas,
  ...latinos,
  ...sinHorno,
  ...veganos,
  ...bebidas,
];

const RECIPE_BY_ID = new Map<string, Recipe>();
for (const recipe of ALL_RECIPES) {
  if (RECIPE_BY_ID.has(recipe.id)) {
    // Ayuda a detectar identificadores duplicados durante el desarrollo.
    console.warn(`[recetas] Identificador duplicado: ${recipe.id}`);
  }
  RECIPE_BY_ID.set(recipe.id, recipe);
}

/** Recetas agrupadas por categoría, manteniendo el orden de los archivos. */
export const RECIPES_BY_CATEGORY: Record<CategoryId, Recipe[]> = {
  pasteles,
  tartas,
  galletas,
  chocolate,
  cuchara,
  helados,
  panaderia,
  fritos,
  cupcakes,
  frutas,
  latinos,
  'sin-horno': sinHorno,
  veganos,
  bebidas,
};

/** Minutos máximos para considerar una receta "rápida". */
export const QUICK_LIMIT = 30;

/** Tiempo total aproximado en minutos (preparación + cocción + reposo). */
export function totalTime(recipe: Recipe): number {
  return recipe.prepTime + recipe.cookTime + (recipe.restTime ?? 0);
}

export function isQuick(recipe: Recipe): boolean {
  return totalTime(recipe) <= QUICK_LIMIT;
}

/** Formatea minutos como "45 min", "1 h" o "1 h 25 min". */
export function formatTime(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hours > 0 && mins > 0) return `${hours} h ${mins} min`;
  if (hours > 0) return `${hours} h`;
  return `${mins} min`;
}

export function getRecipeById(id: string | undefined): Recipe | undefined {
  if (!id) return undefined;
  return RECIPE_BY_ID.get(id);
}

export function getRecipesByCategory(category: CategoryId): Recipe[] {
  return RECIPES_BY_CATEGORY[category] ?? [];
}

export function hasTag(recipe: Recipe, tag: string): boolean {
  return recipe.tags?.includes(tag) ?? false;
}

/** Normaliza texto para búsquedas: minúsculas y sin acentos. */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

const SEARCH_INDEX = new Map<string, string>();
for (const recipe of ALL_RECIPES) {
  const category = getCategory(recipe.category);
  const haystack = [
    recipe.name,
    recipe.description,
    category.name,
    category.shortName,
    ...(recipe.tags ?? []),
    ...recipe.ingredients,
  ].join(' ');
  SEARCH_INDEX.set(recipe.id, normalizeText(haystack));
}

export interface RecipeFilters {
  /** Categoría seleccionada (null o undefined = todas). */
  category?: CategoryId | null;
  /** Solo recetas listas en 30 minutos o menos. */
  quick?: boolean;
  /** Solo recetas sin horno. */
  noOven?: boolean;
  /** Solo recetas veganas. */
  vegan?: boolean;
  /** Solo recetas sin gluten. */
  glutenFree?: boolean;
}

export interface ActiveFilterCount {
  count: number;
}

/** Cuenta cuántos filtros rápidos están activos (para mostrar "Limpiar"). */
export function countActiveFilters(filters: RecipeFilters): number {
  let count = 0;
  if (filters.category) count += 1;
  if (filters.quick) count += 1;
  if (filters.noOven) count += 1;
  if (filters.vegan) count += 1;
  if (filters.glutenFree) count += 1;
  return count;
}

/**
 * Filtra las recetas según texto y filtros.
 * La búsqueda ignora acentos y mayúsculas y busca en nombre, descripción,
 * categoría, etiquetas e ingredientes.
 */
export function filterRecipes(
  recipes: readonly Recipe[],
  query: string,
  filters: RecipeFilters = {},
): Recipe[] {
  const terms = normalizeText(query)
    .split(/\s+/)
    .filter(Boolean);

  return recipes.filter((recipe) => {
    if (filters.category && recipe.category !== filters.category) return false;
    if (filters.quick && !isQuick(recipe)) return false;
    if (filters.noOven && !hasTag(recipe, 'Sin horno')) return false;
    if (filters.vegan && !hasTag(recipe, 'Vegano')) return false;
    if (filters.glutenFree && !hasTag(recipe, 'Sin gluten')) return false;

    if (terms.length === 0) return true;

    const category = getCategory(recipe.category);
    const haystack =
      SEARCH_INDEX.get(recipe.id) ??
      normalizeText(
        [
          recipe.name,
          recipe.description,
          category.name,
          category.shortName,
          ...(recipe.tags ?? []),
          ...recipe.ingredients,
        ].join(' '),
      );
    return terms.every((term) => haystack.includes(term));
  });
}

/** Clave de día local (YYYY-MM-DD) que identifica el día de la receta destacada. */
export function getDayKey(date: Date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Receta destacada para un día concreto (clave YYYY-MM-DD): determinista. */
export function getRecipeOfTheDayForDay(dayKey: string): Recipe {
  const [year, month, day] = dayKey.split('-').map(Number);
  const dayNumber = Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
  const index = ((dayNumber % ALL_RECIPES.length) + ALL_RECIPES.length) % ALL_RECIPES.length;
  return ALL_RECIPES[index];
}

/** Receta destacada del día: cambia cada día de forma determinista. */
export function getRecipeOfTheDay(date: Date = new Date()): Recipe {
  return getRecipeOfTheDayForDay(getDayKey(date));
}

/** Recetas relacionadas: primero las de la misma categoría y luego las que comparten etiquetas. */
export function getRelatedRecipes(recipe: Recipe, limit = 6): Recipe[] {
  const sameCategory = getRecipesByCategory(recipe.category).filter(
    (candidate) => candidate.id !== recipe.id,
  );
  const tags = new Set(recipe.tags ?? []);
  const others = ALL_RECIPES.filter(
    (candidate) =>
      candidate.id !== recipe.id &&
      candidate.category !== recipe.category &&
      (candidate.tags ?? []).some((tag) => tags.has(tag)),
  );

  const result = [...sameCategory];
  for (const candidate of others) {
    if (result.length >= limit) break;
    if (!result.some((item) => item.id === candidate.id)) result.push(candidate);
  }
  return result.slice(0, limit);
}

/** Recetas con una etiqueta concreta (por ejemplo "Sin horno" o "Vegano"). */
export function getRecipesByTag(tag: string): Recipe[] {
  return ALL_RECIPES.filter((recipe) => hasTag(recipe, tag));
}

/** Recetas rápidas (≤ 30 minutos en total). */
export function getQuickRecipes(): Recipe[] {
  return ALL_RECIPES.filter(isQuick);
}

/** Varias recetas al azar, sin repetir. */
export function getRandomRecipes(count: number, excludeId?: string): Recipe[] {
  const pool = ALL_RECIPES.filter((recipe) => recipe.id !== excludeId);
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

/** Número de recetas por categoría, útil para resúmenes y filtros. */
export function getRecipeCountByCategory(): Record<CategoryId, number> {
  const counts = {} as Record<CategoryId, number>;
  for (const category of CATEGORIES) {
    counts[category.id] = RECIPES_BY_CATEGORY[category.id].length;
  }
  return counts;
}
