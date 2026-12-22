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
