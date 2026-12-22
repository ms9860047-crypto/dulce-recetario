/**
 * Escala las cantidades al inicio de una línea de ingrediente.
 *
 * - "2 tazas de harina" × 0.5 → "1 taza de harina"
 * - "3/4 taza de cacao" × 2   → "1 1/2 tazas de cacao"
 * - "1 1/2 cucharaditas de sal" × 2 → "3 cucharaditas de sal"
 * - Las líneas sin cantidad (cabeceras como "Para el glaseado:" o
 *   "azúcar glas para decorar") se devuelven sin cambios.
 */

interface Fraction {
  value: number;
  label: string;
}

const FRACTIONS: Fraction[] = [
  { value: 0, label: '' },
  { value: 1 / 16, label: '1/16' },
  { value: 1 / 12, label: '1/12' },
  { value: 1 / 8, label: '1/8' },
  { value: 1 / 6, label: '1/6' },
  { value: 1 / 4, label: '1/4' },
  { value: 1 / 3, label: '1/3' },
  { value: 3 / 8, label: '3/8' },
  { value: 1 / 2, label: '1/2' },
  { value: 5 / 8, label: '5/8' },
  { value: 2 / 3, label: '2/3' },
  { value: 3 / 4, label: '3/4' },
  { value: 5 / 6, label: '5/6' },
  { value: 7 / 8, label: '7/8' },
  { value: 1, label: '' },
];

const FRACTION_VALUE: Record<string, number> = Object.fromEntries(
  FRACTIONS.filter((f) => f.label).map((f) => [f.label, f.value]),
);

/** Pares singular/plural para los sustantivos que suelen seguir a una cantidad. */
const NOUN_PAIRS: readonly (readonly [string, string])[] = [
  ['taza', 'tazas'],
  ['cucharada', 'cucharadas'],
  ['cucharadita', 'cucharaditas'],
  ['lata', 'latas'],
  ['sobre', 'sobres'],
  ['huevo', 'huevos'],
  ['yema', 'yemas'],
  ['clara', 'claras'],
  ['rama', 'ramas'],
  ['tira', 'tiras'],
  ['disco', 'discos'],
  ['rebanada', 'rebanadas'],
  ['manzana', 'manzanas'],
  ['plátano', 'plátanos'],
  ['fresa', 'fresas'],
  ['pera', 'peras'],
  ['naranja', 'naranjas'],
  ['limón', 'limones'],
  ['durazno', 'duraznos'],
  ['mango', 'mangos'],
  ['bola', 'bolas'],
  ['plancha', 'planchas'],
  ['pizca', 'pizcas'],
  ['gota', 'gotas'],
  ['cono', 'conos'],
  ['almendra', 'almendras'],
  ['botella', 'botellas'],
  ['hoja', 'hojas'],
  ['vaina', 'vainas'],
  ['palito', 'palitos'],
  ['cucharón', 'cucharones'],
];

/** Pares singular/plural de adjetivos que suelen acompañar al sustantivo ("huevos grandes"). */
const ADJECTIVE_PAIRS: readonly (readonly [string, string])[] = [
  ['grande', 'grandes'],
  ['mediano', 'medianos'],
  ['pequeño', 'pequeños'],
  ['maduro', 'maduros'],
  ['picado', 'picados'],
  ['troceado', 'troceados'],
  ['pelado', 'pelados'],
  ['rallado', 'rallados'],
  ['entero', 'enteros'],
];

const SINGULAR_TO_PLURAL = new Map<string, string>();
const PLURAL_TO_SINGULAR = new Map<string, string>();
for (const [singular, plural] of NOUN_PAIRS) {
  if (!SINGULAR_TO_PLURAL.has(singular)) SINGULAR_TO_PLURAL.set(singular, plural);
  if (!PLURAL_TO_SINGULAR.has(plural)) PLURAL_TO_SINGULAR.set(plural, singular);
}

/** Coincide con: "1 1/2", "3/4", "2", "1.5", "0,5" al inicio de la cadena. */
const QUANTITY_RE = /^(\d+\s+\d+\s*\/\s*\d+|\d+\s*\/\s*\d+|\d+(?:[.,]\d+)?)(\s*)/;

function parseQuantity(raw: string): number {
  const text = raw.trim();
  const mixed = text.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mixed) {
    const whole = Number(mixed[1]);
    const num = Number(mixed[2]);
    const den = Number(mixed[3]);
    return den === 0 ? whole : whole + num / den;
  }
  const fraction = text.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (fraction) {
    const num = Number(fraction[1]);
    const den = Number(fraction[2]);
    return den === 0 ? num : num / den;
  }
  return Number(text.replace(',', '.'));
}

/** Redondea a la fracción culinaria más cercana (1/16, 1/8, 1/4, 1/3, 1/2, 2/3, 3/4...). */
function formatQuantity(value: number): { text: string; numeric: number } {
  if (!Number.isFinite(value) || value <= 0) return { text: '0', numeric: 0 };

  // Para cantidades grandes (muchas porciones) redondeamos a medios enteros.
  if (value >= 20) {
    const rounded = Math.round(value * 2) / 2;
    return { text: String(rounded).replace('.', ','), numeric: rounded };
  }

  const whole = Math.floor(value);
  const remainder = value - whole;

  let best = FRACTIONS[0];
  let bestDiff = Number.POSITIVE_INFINITY;
  for (const candidate of FRACTIONS) {
    const diff = Math.abs(candidate.value - remainder);
    if (diff < bestDiff - 1e-9) {
      best = candidate;
      bestDiff = diff;
    }
  }

  let totalWhole = whole;
  let fractionLabel = best.label;
  if (best.value >= 1 - 1e-9) {
    totalWhole += 1;
    fractionLabel = '';
  }

  const fractionValue = fractionLabel ? FRACTION_VALUE[fractionLabel] : 0;
  const numeric = totalWhole + fractionValue;
  const text = [totalWhole > 0 ? String(totalWhole) : '', fractionLabel].filter(Boolean).join(' ');

  return { text: text || '0', numeric };
}

/**
 * Ajusta el sustantivo inmediatamente posterior a la cantidad para que
 * concuerde en número (singular si la cantidad es ≤ 1, plural si es > 1).
 */
function adjustNoun(rest: string, numeric: number): string {
  if (!rest) return rest;
  const match = rest.match(/^([A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)(?=\b)/);
  if (!match) return rest;

  const original = match[1];
  const lower = original.toLowerCase();
  const singular = SINGULAR_TO_PLURAL.has(lower)
    ? lower
    : PLURAL_TO_SINGULAR.get(lower);
  if (!singular) return rest;

  const isSingular = numeric <= 1 + 1e-9;
  const target = isSingular ? singular : SINGULAR_TO_PLURAL.get(singular) ?? singular;
  let tail = rest.slice(original.length);

  // Si justo después hay un adjetivo concordante ("huevos grandes" → "huevo grande"),
  // lo ajustamos también en número.
  const next = tail.match(/^(\s+)([A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)(?=\b)/);
  if (next) {
    const adjective = next[2].toLowerCase();
    const pair = ADJECTIVE_PAIRS.find(([s, p]) => s === adjective || p === adjective);
    if (pair) {
      const [singularAdj, pluralAdj] = pair;
      const adjectiveTarget = isSingular ? singularAdj : pluralAdj;
      const originalAdj = next[2];
      const cased =
        originalAdj[0] === originalAdj[0].toUpperCase()
          ? adjectiveTarget[0].toUpperCase() + adjectiveTarget.slice(1)
          : adjectiveTarget;
      tail = next[1] + cased + tail.slice(next[0].length);
    }
  }

  return target + tail;
}

/**
 * Multiplica la cantidad inicial de una línea por `factor`.
 * Si la línea no empieza por una cantidad, se devuelve igual.
 */
export function scaleIngredient(line: string, factor: number): string {
  if (!Number.isFinite(factor) || factor <= 0) return line;
  if (Math.abs(factor - 1) < 1e-9) return line;

  const match = line.match(QUANTITY_RE);
  if (!match) return line;

  const quantity = parseQuantity(match[1]);
  if (!Number.isFinite(quantity) || quantity <= 0) return line;

  const scaled = quantity * factor;
  const { text, numeric } = formatQuantity(scaled);
  const afterQuantity = line.slice(match[0].length);
  const adjusted = adjustNoun(afterQuantity, numeric);
  return `${text} ${adjusted}`;
}

/** Devuelve la cantidad inicial numérica (o null si la línea no empieza por cantidad). */
export function parseLeadingQuantity(line: string): number | null {
  const match = line.match(QUANTITY_RE);
  if (!match) return null;
  const value = parseQuantity(match[1]);
  return Number.isFinite(value) ? value : null;
}

/** Factores de escalado disponibles en la ficha de receta. */
export const SCALE_FACTORS = [0.5, 1, 2, 3, 4] as const;
