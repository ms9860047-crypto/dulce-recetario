export type CategoryId =
  | 'pasteles'
  | 'tartas'
  | 'galletas'
  | 'chocolate'
  | 'cuchara'
  | 'helados'
  | 'panaderia'
  | 'fritos'
  | 'cupcakes'
  | 'frutas'
  | 'latinos'
  | 'sin-horno'
  | 'veganos'
  | 'bebidas';

export interface Category {
  id: CategoryId;
  name: string;
  shortName: string;
  emoji: string;
  gradient: readonly [string, string];
  description: string;
}

export const CATEGORIES: Category[] = [
  {
    id: 'pasteles',
    name: 'Pasteles y bizcochos',
    shortName: 'Pasteles',
    emoji: '🎂',
    gradient: ['#FF9FB8', '#FFD9E4'],
    description: 'Bizcochos, tartas de cumpleaños y pasteles para compartir',
  },
  {
    id: 'tartas',
    name: 'Tartas y cheesecakes',
    shortName: 'Tartas',
    emoji: '🥧',
    gradient: ['#F6C453', '#FCE7B2'],
    description: 'Cheesecakes cremosos, pies crujientes y tartas de autor',
  },
  {
    id: 'galletas',
    name: 'Galletas',
    shortName: 'Galletas',
    emoji: '🍪',
    gradient: ['#D9A066', '#F1D6B8'],
    description: 'Crujientes, tiernas, rellenas o bañadas en chocolate',
  },
  {
    id: 'chocolate',
    name: 'Chocolate y brownies',
    shortName: 'Chocolate',
    emoji: '🍫',
    gradient: ['#8A5A44', '#C9A28E'],
    description: 'Brownies, blondies, trufas, fudge y caprichos de cacao',
  },
  {
    id: 'cuchara',
    name: 'Postres de cuchara',
    shortName: 'De cuchara',
    emoji: '🍮',
    gradient: ['#EDA83A', '#F9D796'],
    description: 'Flanes, mousses, natillas, pudines y cremas sedosas',
  },
  {
    id: 'helados',
    name: 'Helados y congelados',
    shortName: 'Helados',
    emoji: '🍨',
    gradient: ['#6EC1E8', '#CDEBF8'],
    description: 'Helados sin máquina, sorbetes, granizados y paletas',
  },
  {
    id: 'panaderia',
    name: 'Panadería dulce',
    shortName: 'Panadería',
    emoji: '🥐',
    gradient: ['#E08A4A', '#F5C9A3'],
    description: 'Bollos, croissants, donas, rollos de canela y panes dulces',
  },
  {
    id: 'fritos',
    name: 'Fritos y tradicionales',
    shortName: 'Fritos',
    emoji: '🍩',
    gradient: ['#F07A4F', '#FAC2A8'],
    description: 'Churros, buñuelos, torrijas y otros caprichos dorados',
  },
  {
    id: 'cupcakes',
    name: 'Cupcakes y muffins',
    shortName: 'Cupcakes',
    emoji: '🧁',
    gradient: ['#B394EA', '#E6DAFB'],
    description: 'Cupcakes con buttercream y muffins esponjosos',
  },
  {
    id: 'frutas',
    name: 'Postres de frutas',
    shortName: 'Frutas',
    emoji: '🍓',
    gradient: ['#FF6F61', '#FFC5BD'],
    description: 'Frutas asadas, crumbles, crepes y postres frescos',
  },
  {
    id: 'latinos',
    name: 'Clásicos de España y Latinoamérica',
    shortName: 'Clásicos',
    emoji: '🪅',
    gradient: ['#C96A45', '#EBB79C'],
    description: 'Dulce de leche, pan de muerto, natilla, suspiro limeño y más',
  },
  {
    id: 'sin-horno',
    name: 'Sin horno y express',
    shortName: 'Sin horno',
    emoji: '❄️',
    gradient: ['#5FBFB2', '#C6EDE8'],
    description: 'Postres de nevera, microondas y vasitos listos en minutos',
  },
  {
    id: 'veganos',
    name: 'Veganos y sin gluten',
    shortName: 'Veganos',
    emoji: '🌱',
    gradient: ['#7DBE74', '#D1EECB'],
    description: 'Recetas sin ingredientes de origen animal y opciones sin gluten',
  },
  {
    id: 'bebidas',
    name: 'Batidos y bebidas dulces',
    shortName: 'Bebidas',
    emoji: '🥤',
    gradient: ['#C56B9B', '#EFC3DA'],
    description: 'Chocolate caliente, batidos cremosos, frappés y smoothies',
  },
];

const CATEGORY_INDEX = CATEGORIES.reduce<Partial<Record<CategoryId, Category>>>((acc, category) => {
  acc[category.id] = category;
  return acc;
}, {});

export function getCategory(id: CategoryId): Category {
  return CATEGORY_INDEX[id] ?? CATEGORIES[0];
}

export function isCategoryId(value: unknown): value is CategoryId {
  return typeof value === 'string' && value in CATEGORY_INDEX;
}
