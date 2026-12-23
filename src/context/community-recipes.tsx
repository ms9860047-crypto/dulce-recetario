import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import type { Recipe } from '@/data/types';
import { parseCommunityRecipe } from '@/utils/community-recipes';
import {
  CommunityRecipesError,
  fetchCommunityRecipes,
  generateAndPublishRecipe as publishRecipeRequest,
} from '@/utils/community-recipes-api';

const STORAGE_KEY = 'dulce-recetario:recetas-comunidad:v1';

interface CommunityRecipesContextValue {
  recipes: Recipe[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  generateAndPublish: (query: string) => Promise<Recipe>;
}

const CommunityRecipesContext = createContext<CommunityRecipesContextValue | null>(null);

export function CommunityRecipesProvider({ children }: { children: ReactNode }) {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const latest = await fetchCommunityRecipes();
      setRecipes(latest);
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(latest));
      } catch (caught) {
        console.warn('[recetas-comunidad] No se pudo actualizar la caché local', caught);
      }
    } catch (caught) {
      const message =
        caught instanceof Error
          ? caught.message
          : 'No se pudieron cargar las recetas de la comunidad.';
      setError(message);
      if (!(caught instanceof CommunityRecipesError)) {
        console.warn('[recetas-comunidad] Error al cargar recetas', caught);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (!active || !stored) return;
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setRecipes(
            parsed
              .map(parseCachedRecipe)
              .filter((recipe): recipe is Recipe => recipe !== undefined),
          );
        }
      })
      .catch((caught: unknown) => {
        console.warn('[recetas-comunidad] No se pudo leer la caché local', caught);
      })
      .finally(() => {
        if (active) void refresh();
      });
    return () => {
      active = false;
    };
  }, [refresh]);

  const generateAndPublish = useCallback(async (query: string) => {
    try {
      const recipe = await publishRecipeRequest(query);
      setRecipes((current) => [recipe, ...current.filter((item) => item.id !== recipe.id)]);
      setError(null);
      void AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([recipe, ...recipes.filter((item) => item.id !== recipe.id)]),
      ).catch((caught: unknown) => {
        console.warn('[recetas-comunidad] No se pudo actualizar la caché local', caught);
      });
      return recipe;
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : 'No se pudo generar la receta.';
      setError(message);
      throw new CommunityRecipesError(message);
    }
  }, [recipes]);

  const value = useMemo(
    () => ({ recipes, isLoading, error, refresh, generateAndPublish }),
    [recipes, isLoading, error, refresh, generateAndPublish],
  );

  return (
    <CommunityRecipesContext.Provider value={value}>
      {children}
    </CommunityRecipesContext.Provider>
  );
}

function parseCachedRecipe(value: unknown): Recipe | undefined {
  return parseCommunityRecipe(value);
}

export function useCommunityRecipes(): CommunityRecipesContextValue {
  const context = useContext(CommunityRecipesContext);
  if (!context) {
    throw new Error('useCommunityRecipes debe usarse dentro de <CommunityRecipesProvider>.');
  }
  return context;
}
