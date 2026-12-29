# Auditoría de la landing

29 de diciembre de 2026.

## Casos extremos

Cada falla de esta tabla tiene una prueba en `tests/`, salvo donde se indica.

| Gravedad | Qué se probó | Qué pasaba | Arreglo |
| --- | --- | --- | --- |
| Alta | Pagar tres veces $0.10 y luego lo que falta | Decía que la cantidad exacta excedía el saldo | `domain/pago.ts` suma en centavos |
| Alta | Escribir `12,50` o `1,2,3` como monto | Se leían como 1,250 y 123 | `domain/dinero.ts` los rechaza y pide corregir |
| Alta | Menú en una pantalla de 256 px de alto (o con zoom de 400 %) | Los últimos enlaces quedaban fuera, sin forma de llegar | El menú se desplaza por dentro |
| Alta | Contraste alto de Windows | Desaparecían la línea de tiempo, el avance y el filtro elegido | Colores del sistema. Sin prueba automática |
| Media | Texto al 200 % en un teléfono | La página se ensanchaba a 472 px | Títulos y márgenes limitados por el ancho |
| Media | Compra en diciembre | "24 de enero" sin decir de qué año | Agrega el año cuando cambia |
| Media | 40 pagos registrados | La sección crecía a 3,600 px | La lista tiene un alto máximo |
| Media | Liquidar el pago | El panel se encogía y movía la página | Alto reservado y botón Repetir el ejemplo |
| Media | Fechas en el límite del calendario (2099) | El botón llevaba a un error y se perdía el foco | El botón no aparece si la fecha no es válida |
| Media | Sin JavaScript | Los controles no respondían y nada lo explicaba | Aviso junto a la calculadora |
| Media | Dirección inexistente | Página de error genérica en inglés | `404.astro` con la identidad de Fendo |
| Baja | El banco tiene menos que lo anotado | "Hay –$33 de diferencia, gasto que no anotaste" | Texto propio para cargos anotados de más. Sin prueba automática |

Los nombres largos o sin espacios, montos de siete cifras, emojis y 16 tarjetas se prueban con `tests/fixtures/extremos.ts`.

## Animaciones

Solo el salto de la billetera tiene prueba automática. Lo demás se revisó en el código.

| Gravedad | Dónde | Qué pasaba | Arreglo |
| --- | --- | --- | --- |
| Alta | Filtro de la billetera | Al cambiar a mitad del movimiento, las tarjetas saltaban 84 px | `useReacomodo.ts` parte de la posición visible |
| Media | Calculadora y barra de avance | 450 y 500 ms, lentas para algo que responde a cada tecla | 300 ms |
| Media | Ajuste de saldo | Entraba con animación y desaparecía de golpe | Sale por donde entró, en 160 ms |
| Media | Fichas de la portada | El navegador repintaba el dibujo en cada cuadro | Cada ficha es una capa |
| Baja | Pago completo | La paloma solo aparecía | Se traza de izquierda a derecha |
| Baja | Preguntas | Cerraban a la misma velocidad que abrían | Abren en 220 ms y cierran en 160 ms |
| Baja | Duraciones | Nueve valores escritos a mano | Tres variables en `tokens.css` |

No se tocaron las fichas de estados que siguen el desplazamiento ni la respuesta al pulsar. Las animaciones agregadas después de esta auditoría están en el README.

## SEO

- Título de menos de 60 caracteres y descripción con "fecha de corte" y "no generar intereses".
- Canonical, imagen para compartir, sitemap y datos estructurados (Organization, WebSite, WebPage). Dependen de `SITE_URL`.
- `robots.txt`, iconos, manifiesto y página 404 sin indexar.
- Sección "¿Qué es Fendo?" al inicio, con una definición directa.
- No se marcó la app como `MobileApplication`, porque todavía no se puede descargar. Tampoco se agregó marcado FAQ: Google dejó de mostrar ese resultado enriquecido en 2026.

Lighthouse móvil, en local: 100 en rendimiento, accesibilidad, buenas prácticas y SEO. LCP de 1.5 s y CLS de 0. Hay que repetirlo con el sitio publicado.

## Por comprobar

- Teléfono real de gama baja, sobre todo la entrada de la portada y el filtro.
- NVDA, VoiceOver y TalkBack.
