import { router } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { StyleSheet, View } from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { Colors, Radius, Shadows } from '@/constants/theme';

export function generateMetadata(): Metadata {
  return {
    title: 'Página no encontrada · Dulce Recetario',
    description: 'La página que buscas no existe, pero en Dulce Recetario hay 143 postres esperándote.',
  };
}

export default function NotFoundScreen() {
  return (
    <View style={styles.screen}>
      <EmptyState
        emoji="🧁"
        title="¡Ups! Esta página se deshizo"
        message="No encontramos lo que buscabas, pero seguro que hay un postre esperándote en el recetario."
        actionLabel="Volver al inicio"
        onAction={() => router.replace('/')}
        style={styles.card}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    ...Shadows.card,
  },
});
