import { Ionicons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import {
  TabList,
  TabSlot,
  TabTrigger,
  Tabs,
  type TabListProps,
  type TabTriggerSlotProps,
} from 'expo-router/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts, MaxContentWidth, Radius, Shadows, Spacing } from '@/constants/theme';
import { useViewportWidth } from '@/hooks/use-viewport-width';

interface WebTab {
  name: string;
  href: Href;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}

const TABS: readonly WebTab[] = [
  { name: 'index', href: '/', label: 'Inicio', icon: 'home' },
  { name: 'recetas', href: '/recetas', label: 'Recetas', icon: 'book' },
  { name: 'favoritos', href: '/favoritos', label: 'Favoritos', icon: 'heart' },
];

/**
 * Barra de pestañas web: píldora flotante en la parte superior con la marca
 * "Dulce Recetario" y los tres accesos principales.
 */
export default function AppTabs() {
  return (
    <Tabs style={styles.tabs}>
      <TabSlot style={styles.slot} />
      <TabList asChild>
        <FloatingTabList>
          {TABS.map((tab) => (
            <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
              <TabButton icon={tab.icon}>{tab.label}</TabButton>
            </TabTrigger>
          ))}
        </FloatingTabList>
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> & {
  icon: keyof typeof Ionicons.glyphMap;
};

function TabButton({ children, isFocused, icon, ...props }: TabButtonProps) {
  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      accessibilityState={{ selected: !!isFocused }}
      style={({ pressed }) => [
        styles.tabButton,
        isFocused && styles.tabButtonActive,
        pressed && styles.pressed,
      ]}>
      <Ionicons
        name={icon}
        size={17}
        color={isFocused ? Colors.white : Colors.textSecondary}
      />
      <Text style={[styles.tabLabel, isFocused && styles.tabLabelActive]}>{children}</Text>
    </Pressable>
  );
}

function FloatingTabList(props: TabListProps) {
  const width = useViewportWidth();
  const compact = width < 560;

  return (
    <View style={styles.tabListContainer}>
      <View style={styles.innerContainer}>
        <View style={styles.brand}>
          <Text style={styles.brandEmoji}>🍰</Text>
          {!compact && <Text style={styles.brandText}>Dulce Recetario</Text>}
        </View>
        <View style={styles.tabsGroup}>{props.children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  slot: {
    flex: 1,
    height: '100%',
  },
  tabListContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: 14,
    paddingHorizontal: Spacing.three,
    alignItems: 'center',
    zIndex: 50,
    pointerEvents: 'box-none',
  },
  innerContainer: {
    width: '100%',
    maxWidth: MaxContentWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
    backgroundColor: Colors.surface,
    borderRadius: Radius.pill,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingVertical: 7,
    paddingLeft: 18,
    paddingRight: 8,
    ...Shadows.floating,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
  },
  brandEmoji: {
    fontSize: 24,
    lineHeight: 28,
  },
  brandText: {
    fontFamily: Fonts.serif,
    fontSize: 19,
    fontWeight: '700',
    color: Colors.text,
    letterSpacing: -0.2,
  },
  tabsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: Radius.pill,
  },
  tabButtonActive: {
    backgroundColor: Colors.primary,
  },
  tabLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  tabLabelActive: {
    color: Colors.white,
  },
  pressed: {
    opacity: 0.75,
  },
});
