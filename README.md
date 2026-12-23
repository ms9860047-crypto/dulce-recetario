# 🍰 Dulce Recetario

Aplicación de recetas de postres hecha con **Expo SDK 58**, **React Native** y **Expo Router** (Android, iOS y web). Interfaz en español, paleta cálida de obrador y funcionamiento sin conexión.

## Contenido

**143 recetas** repartidas en 14 categorías:

| Categoría | Recetas |
| --- | --- |
| 🎂 Pasteles y bizcochos | 12 |
| 🥧 Tartas y cheesecakes | 12 |
| 🍪 Galletas | 12 |
| 🍫 Chocolate y brownies | 12 |
| 🍮 Postres de cuchara | 13 |
| 🍨 Helados y congelados | 12 |
| 🥐 Panadería dulce | 10 |
| 🍩 Fritos y tradicionales | 8 |
| 🧁 Cupcakes y muffins | 8 |
| 🍓 Postres de frutas | 9 |
| 🪅 Clásicos de España y Latinoamérica | 11 |
| ❄️ Sin horno y express | 9 |
| 🌱 Veganos y sin gluten | 8 |
| 🥤 Batidos y bebidas dulces | 7 |

Cada receta incluye descripción, tiempos (preparación, cocción y reposo), porciones, dificultad, etiquetas, ingredientes, pasos y un consejo.

## Funcionalidades

- **Inicio**: buscador, sugerencias, receta del día, acceso a las 14 categorías, carruseles de recetas rápidas (≤ 30 min), sin horno y veganas, y botón de receta al azar.
- **Recetas**: buscador por nombre, ingrediente, etiqueta o categoría (sin distinguir acentos ni mayúsculas), filtros por categoría y filtros rápidos (Rápidas, Sin horno, Veganas, Sin gluten), contador de resultados y cuadrícula responsive (2, 3 o 4 columnas).
- **Favoritos**: guarda tus recetas con el corazón; se conservan entre sesiones con `AsyncStorage`. Puedes vaciarlos con confirmación.
- **Ficha de receta**: ingredientes con casillas para ir tachando, **ajuste de porciones** (×½, ×1, ×2, ×3, ×4) que escala cantidades y concuerda singular/plural, pasos numerados, consejo, recetas relacionadas y botón de compartir (hoja nativa en móvil; copia al portapapeles en web).

Las búsquedas sin resultados también permiten pedir una receta nueva a la IA. La receta se publica para todos y aparece en el inicio, el recetario, las categorías y favoritos.

## Estructura

```
src/
  app/                 Rutas de Expo Router
    _layout.tsx        Tema, favoritos y pila de navegación
    (tabs)/            Inicio, Recetas y Favoritos
    receta/[id].tsx    Detalle de receta
    +not-found.tsx     Página no encontrada
  components/          Tarjetas, cuadrícula, carrusel, chips, barra de búsqueda...
  constants/           Tema (colores, tipografías, sombras) y categorías
  context/             Favoritos (AsyncStorage)
  data/                Tipos y recetas por categoría (src/data/recipes)
  hooks/               Medidas de pantalla y ancho de viewport seguro para SSR
  utils/               Búsqueda/filtros y escalado de ingredientes
```

## Cómo ejecutar

```bash
npm install
npx expo start
```

En Windows puedes usar el lanzador incluido `iniciar-expo.cmd`, que prepara el `PATH` y arranca Expo. Desde la terminal de Expo pulsa `w` para abrir la versión web, `a` para Android o escanea el código QR con Expo Go.

## Google AdSense

La integración web admite anuncios automáticos y genera `ads.txt` durante la exportación. Para activarla después de que Google apruebe el sitio:

1. En el repositorio `ms9860047-crypto.github.io`, abre **Settings → Secrets and variables → Actions → Variables**.
2. Crea la variable `ADSENSE_PUBLISHER_ID` con tu ID de editor (`pub-` seguido de 16 dígitos).
3. Ejecuta el workflow **Build and deploy Dulce Recetario to Pages** desde **Actions**.

El ID de editor es público; no configures contraseñas ni claves privadas en esa variable. Sin el ID, la web se publica normalmente sin cargar AdSense.

Comprobaciones:

```bash
npx tsc --noEmit
npx expo lint
npx expo-doctor
```

## Añadir recetas

Cada categoría vive en `src/data/recipes/<categoria>.ts` y exporta un array de `Recipe` (ver `src/data/types.ts`). Las recetas se agrupan automáticamente en `src/utils/recipes.ts`. Las líneas de ingrediente que empiezan por cantidad (por ejemplo `"1 1/2 tazas de harina"`) se escalan solas; las que terminan en `:` se muestran como subtítulos.

## Activar las recetas de la comunidad

La app se publica como sitio estático en GitHub Pages; para generar recetas con IA y compartirlas entre visitantes necesita la API de Vercel y una base de datos de Supabase. La clave de OpenRouter y la clave secreta de Supabase solo se configuran en Vercel, nunca en la app.

1. Crea un proyecto de Supabase y ejecuta este SQL en el editor:

   ```sql
   create table public.community_recipes (
     id text primary key,
     recipe jsonb not null,
     created_at timestamptz not null default now()
   );

   alter table public.community_recipes enable row level security;
   grant select, insert on table public.community_recipes to service_role;
   ```

   No crees políticas para `anon` ni expongas la clave `service_role` en el cliente.
2. Importa este repositorio en Vercel. `vercel.json` configura la exportación web estática y las funciones de `api/`.
3. En las variables de entorno de Vercel configura:
   - `OPENROUTER_API_KEY`: clave de API de OpenRouter.
   - `SUPABASE_URL`: URL del proyecto Supabase.
   - `SUPABASE_SECRET_KEY`: clave secreta `sb_secret_...` del proyecto.
   - `ALLOWED_ORIGINS`: origen del sitio publicado en GitHub Pages, sin ruta ni barra final (por ejemplo `https://ms9860047-crypto.github.io`). Separa con comas los orígenes adicionales que uses, como `http://localhost:8081` para desarrollo web.
   - La API usa `nvidia/nemotron-3-ultra-550b-a55b:free` sin fallback a modelos de pago. OpenRouter limita el nivel gratuito a 50 solicitudes diarias si no se compran créditos.
4. Despliega el proyecto en Vercel y copia la URL de la API: `https://<tu-proyecto>.vercel.app/api/community-recipes`.
5. En el repositorio `ms9860047-crypto/ms9860047-crypto.github.io`, abre **Settings → Secrets and variables → Actions → Variables** y crea `RECIPE_API_URL` con esa URL. Vuelve a ejecutar **Build and deploy Dulce Recetario to Pages** para que la web conozca el backend.

Para desarrollo local, define `EXPO_PUBLIC_RECIPE_API_URL` con la URL pública de la API. Esta variable solo contiene la dirección pública del endpoint; no pongas claves privadas en variables `EXPO_PUBLIC_*`. La API limita temporalmente las generaciones por dirección IP y usa una variante gratuita fija, sin fallback a modelos de pago.
