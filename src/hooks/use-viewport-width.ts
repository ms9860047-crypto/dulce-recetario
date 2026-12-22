import { useSyncExternalStore } from 'react';
import { Platform, useWindowDimensions } from 'react-native';

/**
 * Ancho de ventana seguro para renderizado en servidor (SSR) en web.
 *
 * Durante el render del servidor y la primera pasada de hidratación se usa un
 * ancho neutro; después React pasa al ancho real del navegador. Así el HTML del
 * servidor y el primer render del cliente coinciden y no hay errores de
 * hidratación cuando el diseño depende del ancho (columnas, barra compacta...).
 */
export const SSR_FALLBACK_WIDTH = 1280;

function subscribeResize(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('resize', onChange);
  window.addEventListener('orientationchange', onChange);
  return () => {
    window.removeEventListener('resize', onChange);
    window.removeEventListener('orientationchange', onChange);
  };
}

function getClientWidth(): number {
  return typeof window !== 'undefined' && typeof window.innerWidth === 'number'
    ? window.innerWidth
    : SSR_FALLBACK_WIDTH;
}

function getServerWidth(): number {
  return SSR_FALLBACK_WIDTH;
}

function useWebViewportWidth(): number {
  return useSyncExternalStore(subscribeResize, getClientWidth, getServerWidth);
}

function useNativeViewportWidth(): number {
  return useWindowDimensions().width;
}

/** Ancho del viewport (px), seguro para SSR en web y reactivo en nativo. */
export const useViewportWidth: () => number =
  Platform.OS === 'web' ? useWebViewportWidth : useNativeViewportWidth;
