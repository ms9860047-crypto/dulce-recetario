import { isCategoryId } from '../constants/categories';
import type { Difficulty, Recipe } from '@/data/types';

const DIFFICULTIES: readonly Difficulty[] = ['Fácil', 'Media', 'Difícil'];

function isString(value: unknown, maxLength: number): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength;
}

function isStringArray(value: unknown, minLength: number, maxLength: number): value is string[] {
  return (
    Array.isArray(value) &&
    value.length >= minLength &&
    value.length <= maxLength &&
    value.every((item) => isString(item, 300))
  );
}

function isMinutes(value: unknown): value is number {
  return Number.isInteger(value) && typeof value === 'number' && value >= 0 && value <= 1440;
}

export function parseCommunityRecipe(value: unknown): Recipe | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const recipe = value as Record<string, unknown>;

  if (
    !isString(recipe.id, 100) ||
    !isString(recipe.name, 100) ||
    !isCategoryId(recipe.category) ||
    !isString(recipe.emoji, 16) ||
    !isString(recipe.description, 500) ||
    !isMinutes(recipe.prepTime) ||
    !isMinutes(recipe.cookTime) ||
    !isMinutes(recipe.restTime) ||
    typeof recipe.servings !== 'number' ||
    !Number.isInteger(recipe.servings) ||
    recipe.servings < 1 ||
    recipe.servings > 100 ||
    typeof recipe.difficulty !== 'string' ||
    !DIFFICULTIES.includes(recipe.difficulty as Difficulty) ||
    !isStringArray(recipe.ingredients, 2, 30) ||
    !isStringArray(recipe.steps, 2, 25) ||
    !isString(recipe.tip, 500) ||
    (recipe.tags !== undefined && !isStringArray(recipe.tags, 0, 10))
  ) {
    return undefined;
  }

  return { ...recipe, origin: 'community' } as Recipe;
}
