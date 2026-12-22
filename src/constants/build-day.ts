/**
 * Día de compilación (clave YYYY-MM-DD) del export estático.
 *
 * La página de inicio prerrenderizada incluye la "Receta del día" del día en que
 * se exportó. Al hidratar se usa esta misma fecha para que el HTML y el cliente
 * coincidan, y justo después la app pasa al día real del visitante. Así no hay
 * errores de hidratación aunque el sitio se visite días después de publicarse.
 *
 * `scripts/export-web.mjs` define EXPO_PUBLIC_BUILD_DAY antes de ejecutar
 * `expo export`. En desarrollo (sin esa variable) se usa el día de hoy.
 */
const FALLBACK_DAY = '2026-12-21';

export const BUILD_DAY_KEY: string = process.env.EXPO_PUBLIC_BUILD_DAY ?? FALLBACK_DAY;
