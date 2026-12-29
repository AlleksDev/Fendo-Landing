# Landing de Fendo

Página de una sola ruta con la identidad Señal. Usa Astro para el HTML estático y React solo en las cinco demostraciones interactivas.

## Empezar

Necesitas Node.js 22.12 o posterior.

```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # genera dist/
npm run preview
```

Al publicar, define `SITE_URL` (por ejemplo `SITE_URL=https://tu-dominio.mx npm run build`). Activa la URL canónica, la imagen para compartir, los datos estructurados y el sitemap. En Vercel se usa el dominio de producción si no la defines. Después, registra el sitio en Google Search Console y envía `sitemap-index.xml`. El contenido de `dist/` funciona en cualquier hosting estático, desde la raíz del dominio.

## Estructura

| Carpeta | Contenido |
| --- | --- |
| `src/domain` | Reglas sin interfaz: ciclo de la tarjeta, pagos, orden de la billetera, conciliación, fechas y montos |
| `src/content` | Textos, navegación y datos de ejemplo. Empieza aquí para cambiar una frase |
| `src/components/sections` | Una sección de la página por archivo |
| `src/components/demos` | Demostraciones en React con sus CSS Modules |
| `src/components/ui` | Marcas de estado, logo e ilustración |
| `src/components/layout` | Encabezado y pie |
| `src/lib` | Tema, menú, pestañas, sección activa y animaciones |
| `src/styles` | Paleta de Señal y estilos base |

`tests/fixtures/extremos.ts` tiene los peores casos con el mismo formato que `src/content/ejemplos.ts`. Se ven con `DATOS=extremos npm run dev` (en PowerShell, `$env:DATOS='extremos'; npm run dev`).

`domain` no importa nada de la interfaz. Las demostraciones reciben sus reglas de `domain` y sus datos de `content`.

Las cinco funciones viven en `sections/Funciones.astro`, una por pestaña. Para agregar otra, escribe su texto en `funciones` (`content/textos.ts`) y añade un `<Funcion>` con su demostración. Cada `id` es también un enlace: `/#pago` abre esa pestaña.

## Pruebas

```sh
npm run check      # tipos
npm test           # reglas de dominio
npx playwright install chromium
npm run test:ui    # recorrido en escritorio y móvil, con axe
```

Si ya tienes Chrome, define `PW_CANAL=chrome` y omite la instalación de Chromium.

## Movimiento

- Portada: el título guía, el texto lo sigue y las tres fichas suben y se abren en abanico. Con el puntero, cada ficha sale por su propio eje y las de enfrente le abren paso.
- Secciones: los bloques con `data-aparecer` entran una sola vez al llegar (`lib/aparecer.ts`). `--orden` los escalona 70 ms.
- Menú: una sola marca se desliza hasta la sección que cruza el centro de la pantalla (`lib/seccionActiva.ts`). `data-parte-de` agrupa una sección con otra.
- Funciones: el panel entra desde el lado de su pestaña, el anterior se desvanece y la carpeta cambia de alto (`lib/pestanas.ts`).
- Tema y cambio de página: fundido con View Transitions donde el navegador lo permite. En los demás es inmediato.
- Las duraciones y curvas viven en `tokens.css`: 160 ms para pulsar y salir, 220 ms para aparecer, 300 ms para moverse y 600 ms para las entradas.
- Todo se puede interrumpir a la mitad. Sin JavaScript no se oculta nada, y con movimiento reducido no hay desplazamientos.

## Supuestos de la calculadora

- Un cargo del día del corte entra en ese corte.
- Si el mes no tiene el día de corte indicado, se usa el último día del mes.
- La opción de fin de semana pasa sábado y domingo al lunes. No considera días feriados.

La fuente Archivo se distribuye con licencia OFL (`public/archivo-OFL.txt`).
