import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

const STORAGE_KEY = 'dulce-recetario:favoritos:v1';

interface FavoritesContextValue {
  /** Identificadores de las recetas guardadas. */
  favorites: string[];
  /** True cuando ya se leyó el almacenamiento local. */
  isReady: boolean;
  isFavorite: (recipeId: string) => boolean;
  toggleFavorite: (recipeId: string) => void;
  clearFavorites: () => void;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

async function persist(ids: string[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch (error) {
    console.warn('[favoritos] No se pudo guardar en el almacenamiento local', error);
  }
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isReady, setIsReady] = useState(false);
  const favoritesRef = useRef<string[]>([]);

  // Carga inicial desde AsyncStorage (funciona en web con localStorage).
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (cancelled || !stored) return;
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter((item): item is string => typeof item === 'string');
          favoritesRef.current = valid;
          setFavorites(valid);
        }
      } catch (error) {
        console.warn('[favoritos] No se pudo leer el almacenamiento local', error);
      } finally {
        if (!cancelled) setIsReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const updateFavorites = useCallback((updater: (current: string[]) => string[]) => {
    const next = updater(favoritesRef.current);
    favoritesRef.current = next;
    setFavorites(next);
    void persist(next);
  }, []);

  const toggleFavorite = useCallback(
    (recipeId: string) => {
      updateFavorites((current) =>
        current.includes(recipeId)
          ? current.filter((id) => id !== recipeId)
          : [recipeId, ...current],
      );
    },
    [updateFavorites],
  );

  const clearFavorites = useCallback(() => {
    updateFavorites(() => []);
  }, [updateFavorites]);

  const value = useMemo<FavoritesContextValue>(
    () => ({
      favorites,
      isReady,
      isFavorite: (recipeId: string) => favorites.includes(recipeId),
      toggleFavorite,
      clearFavorites,
    }),
    [favorites, isReady, toggleFavorite, clearFavorites],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites(): FavoritesContextValue {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites debe usarse dentro de <FavoritesProvider>.');
  }
  return context;
}
