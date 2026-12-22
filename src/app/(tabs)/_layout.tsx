import AppTabs from '@/components/app-tabs';

/**
 * Layout de las pestañas principales.
 * En web `AppTabs` resuelve a `app-tabs.web.tsx` (barra flotante superior) y
 * en Android/iOS a `app-tabs.tsx` (pestañas nativas inferiores).
 */
export default function TabsLayout() {
  return <AppTabs />;
}
