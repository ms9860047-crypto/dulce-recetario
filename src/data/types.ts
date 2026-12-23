import type { CategoryId } from '@/constants/categories';

export type Difficulty = 'Fácil' | 'Media' | 'Difícil';

/**
 * Etiquetas especiales que se usan en filtros rápidos y distintivos.
 * Otras etiquetas (Clásico, Horno, Fiesta, ...) son descriptivas.
 */
export type RecipeTag = 'Sin horno' | 'Vegano' | 'Sin gluten' | (string & {});

export interface Recipe {
  /** Identificador único en formato slug. */
  id: string;
  /** Marca recetas publicadas por la comunidad para usar la ruta estática compartida. */
  origin?: 'community';
  name: string;
  category: CategoryId;
  emoji: string;
  description: string;
  /** Minutos de preparación activa. */
  prepTime: number;
  /** Minutos de horno o cocción (0 si no necesita). */
  cookTime: number;
  /** Minutos de nevera, reposo o enfriado (opcional). */
  restTime?: number;
  servings: number;
  difficulty: Difficulty;
  tags?: RecipeTag[];
  ingredients: string[];
  steps: string[];
  tip?: string;
}
