import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useViewportWidth } from '@/hooks/use-viewport-width';

export interface ScreenInsets {
  /** Espacio superior para que el contenido no quede tapado (barra web, notch...). */
  top: number;
  /** Espacio inferior mínimo (barra de pestañas nativa, margen de página...). */
  bottom: number;
  horizontal: number;
  width: number;
  isWeb: boolean;
  isWide: boolean;
}

/**
 * Medidas de página coherentes en web y nativo.
 * En web las pestañas son una barra flotante arriba, así que las páginas que
 * viven dentro de `(tabs)` reservan ~94 px arriba.
 */
export function useScreenInsets(inTabBar = false): ScreenInsets {
  const insets = useSafeAreaInsets();
  const width = useViewportWidth();
  const isWeb = Platform.OS === 'web';
  const isWide = width >= 820;

  const horizontal = width >= 1120 ? 28 : width >= 820 ? 24 : 18;

  const top = isWeb
    ? inTabBar
      ? 94
      : 20
    : Math.max(insets.top, 8) + (inTabBar ? 12 : 8);

  const bottom = isWeb
    ? inTabBar
      ? 48
      : 36
    : inTabBar
      ? Math.max(insets.bottom, 12) + 104
      : Math.max(insets.bottom, 12) + 32;

  return { top, bottom, horizontal, width, isWeb, isWide };
}
