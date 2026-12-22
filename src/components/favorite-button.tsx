import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';
import type { GestureResponderEvent, StyleProp, ViewStyle } from 'react-native';

import { Colors, Shadows, Spacing } from '@/constants/theme';
import { useFavorites } from '@/context/favorites';

interface FavoriteButtonProps {
  recipeId: string;
  /** `floating` = botón circular blanco sobre la tarjeta; `plain` = solo el corazón. */
  variant?: 'floating' | 'plain';
  size?: number;
  /** Color del icono en estado no activo (para fondos oscuros). */
  inactiveColor?: string;
  style?: StyleProp<ViewStyle>;
  /** Se llama después de alternar el favorito (útil para detener la navegación). */
  onToggle?: (nowFavorite: boolean) => void;
}

export function FavoriteButton({
  recipeId,
  variant = 'floating',
  size = 20,
  inactiveColor = Colors.textSecondary,
  style,
  onToggle,
}: FavoriteButtonProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const active = isFavorite(recipeId);

  const handlePress = (event: GestureResponderEvent) => {
    // Evita que el toque abra la receta cuando el botón está dentro de una tarjeta.
    event.stopPropagation?.();
    toggleFavorite(recipeId);
    onToggle?.(!active);
  };

  const isFloating = variant === 'floating';

  return (
    <Pressable
      onPress={handlePress}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={active ? 'Quitar de favoritos' : 'Añadir a favoritos'}
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [
        isFloating && styles.floating,
        isFloating && { width: size * 2.1, height: size * 2.1, borderRadius: size * 1.05 },
        !isFloating && styles.plain,
        pressed && styles.pressed,
        style,
      ]}>
      <Ionicons
        name={active ? 'heart' : 'heart-outline'}
        size={size}
        color={active ? Colors.primary : inactiveColor}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  floating: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.overlayLight,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.9)',
    ...Shadows.card,
  },
  plain: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.two,
    borderRadius: Spacing.four,
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.94 }],
  },
});
