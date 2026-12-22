import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

interface EmojiTileProps {
  emoji: string;
  gradient: readonly [string, string];
  /** Tamaño del emoji en píxeles. */
  emojiSize?: number;
  /** Estilo del contenedor (alto, ancho, radios...). */
  style?: StyleProp<ViewStyle>;
  /** Radio de los bordes; por defecto se hereda de `style` o 0. */
  borderRadius?: number;
  /** Oculta los círculos decorativos para piezas muy pequeñas. */
  plain?: boolean;
}

/**
 * "Fotografía" ilustrada de una receta: degradado cálido de la categoría,
 * círculos decorativos y el emoji protagonista. Funciona sin conexión.
 */
export function EmojiTile({
  emoji,
  gradient,
  emojiSize = 54,
  style,
  borderRadius = 0,
  plain = false,
}: EmojiTileProps) {
  return (
    <LinearGradient
      colors={gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.tile, { borderRadius }, style]}>
      {!plain && (
        <>
          <View style={[styles.bubble, styles.bubbleTop]} />
          <View style={[styles.bubble, styles.bubbleBottom]} />
          <View style={[styles.bubble, styles.bubbleTiny]} />
        </>
      )}
      <Text
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.emoji, { fontSize: emojiSize, lineHeight: Math.round(emojiSize * 1.25) }]}>
        {emoji}
      </Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  emoji: {
    textAlign: 'center',
    // Sombra suave para dar relieve al emoji sobre el degradado.
    textShadowColor: 'rgba(59, 42, 32, 0.18)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 8,
  },
  bubble: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    borderRadius: 999,
  },
  bubbleTop: {
    width: 96,
    height: 96,
    top: -34,
    right: -22,
  },
  bubbleBottom: {
    width: 70,
    height: 70,
    bottom: -26,
    left: -16,
  },
  bubbleTiny: {
    width: 18,
    height: 18,
    top: '26%' as unknown as number,
    left: '16%' as unknown as number,
    backgroundColor: 'rgba(255, 255, 255, 0.38)',
  },
});
