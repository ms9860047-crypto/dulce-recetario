import { Platform } from 'react-native';

import { parseCommunityRecipe } from '@/utils/community-recipes';
import type { Recipe } from '@/data/types';

const API_PATH = '/api/community-recipes';

export class CommunityRecipesError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CommunityRecipesError';
  }
}

function getApiUrl(): string | undefined {
  const configuredUrl = process.env.EXPO_PUBLIC_RECIPE_API_URL?.trim();
  if (configuredUrl) return configuredUrl.replace(/\/+$/, '');
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    if (window.location.hostname.endsWith('.github.io')) return undefined;
    return `${window.location.origin}${API_PATH}`;
  }
  return undefined;
}

async function request(path: string, init?: RequestInit): Promise<unknown> {
  const apiUrl = getApiUrl();
  if (!apiUrl) {
    throw new CommunityRecipesError(
      'El servicio de recetas aún no está configurado para esta aplicación.',
    );
  }

  let response: Response;
  try {
    response = await fetch(path ? `${apiUrl}${path}` : apiUrl, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    });
  } catch {
    throw new CommunityRecipesError(
      'No se pudo conectar con el servicio de recetas. Comprueba tu conexión e inténtalo de nuevo.',
    );
  }

  const payload: unknown = await response.json().catch(() => undefined);
  if (!response.ok) {
    const message =
      typeof payload === 'object' &&
      payload !== null &&
      'error' in payload &&
      typeof payload.error === 'string'
        ? payload.error
        : 'No se pudo completar la solicitud.';
    throw new CommunityRecipesError(message);
  }
  return payload;
}

export async function fetchCommunityRecipes(): Promise<Recipe[]> {
  const payload = await request('');
  if (typeof payload !== 'object' || payload === null || !('recipes' in payload)) {
    throw new CommunityRecipesError('El servicio devolvió una respuesta de recetas no válida.');
  }
  if (!Array.isArray(payload.recipes)) {
    throw new CommunityRecipesError('El servicio devolvió una lista de recetas no válida.');
  }

  const recipes = payload.recipes
    .map(parseCommunityRecipe)
    .filter((recipe): recipe is Recipe => recipe !== undefined);
  if (recipes.length !== payload.recipes.length) {
    throw new CommunityRecipesError('El servicio devolvió una o más recetas con datos no válidos.');
  }
  return recipes;
}

export async function generateAndPublishRecipe(query: string): Promise<Recipe> {
  const payload = await request('', {
    method: 'POST',
    body: JSON.stringify({ query }),
  });
  const recipe =
    typeof payload === 'object' && payload !== null && 'recipe' in payload
      ? parseCommunityRecipe(payload.recipe)
      : undefined;
  if (!recipe) {
    throw new CommunityRecipesError('El servicio devolvió una receta con datos no válidos.');
  }
  return recipe;
}
