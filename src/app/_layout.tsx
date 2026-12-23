import { Ionicons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { Colors } from '@/constants/theme';
import { CommunityRecipesProvider } from '@/context/community-recipes';
import { FavoritesProvider } from '@/context/favorites';

// Mantenemos la pantalla de bienvenida hasta que la app está lista.
SplashScreen.preventAutoHideAsync().catch(() => {});

const DulceTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Colors.primary,
    background: Colors.background,
    card: Colors.background,
    text: Colors.text,
    border: Colors.border,
    notification: Colors.primary,
  },
};

export default function RootLayout() {
  // Carga la fuente de los iconos (Ionicons) antes de pintar la app.
  // En la exportación estática `useFonts` registra la fuente en el servidor y
  // devuelve `true`; en el navegador la detecta ya cargada en el HTML. Así los
  // iconos se renderizan igual en servidor y cliente y no rompen la hidratación.
  useFonts(Ionicons.font);

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  return (
    <CommunityRecipesProvider>
      <FavoritesProvider>
        <ThemeProvider value={DulceTheme}>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: Colors.background },
            }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="receta/[id]" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="+not-found" />
          </Stack>
        </ThemeProvider>
      </FavoritesProvider>
    </CommunityRecipesProvider>
  );
}
