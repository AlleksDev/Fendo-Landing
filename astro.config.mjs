import { fileURLToPath } from 'node:url';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

// SITE_URL activa canonical, imagen para compartir, datos estructurados y sitemap.
// En Vercel se toma el dominio de producción si no la defines.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = process.env.SITE_URL || (vercel ? `https://${vercel}` : undefined);
if (!site && process.argv.includes('build')) {
  console.warn('Falta SITE_URL: esta compilación no incluye canonical, sitemap ni imagen para compartir.');
}

// DATOS=extremos cambia los ejemplos por los peores casos. Nunca se usa al publicar.
const extremos = process.env.DATOS === 'extremos';

export default defineConfig({
  site,
  integrations: [react(), ...(site ? [sitemap()] : [])],
  devToolbar: { enabled: false },
  vite: {
    resolve: {
      alias: extremos
        ? [{ find: '@/content/ejemplos', replacement: fileURLToPath(new URL('./tests/fixtures/extremos.ts', import.meta.url)) }]
        : [],
    },
  },
});
