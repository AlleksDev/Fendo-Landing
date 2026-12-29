import { defineConfig, devices } from '@playwright/test';

// PW_CANAL=chrome usa el Chrome instalado en lugar del Chromium de Playwright.
const channel = process.env.PW_CANAL || undefined;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  use: { baseURL: 'http://localhost:4399', channel, locale: 'es-MX' },
  projects: [
    { name: 'escritorio', use: { ...devices['Desktop Chrome'], channel, viewport: { width: 1440, height: 900 } } },
    { name: 'movil', use: { ...devices['Pixel 7'], channel } },
  ],
  webServer: [
    {
      command: 'npm run build && npm run preview -- --port 4399 --ignore-lock',
      url: 'http://localhost:4399',
      env: { SITE_URL: 'https://fendo.example' },
    },
    {
      command: 'npm run build -- --outDir dist-extremos && npm run preview -- --outDir dist-extremos --port 4398 --ignore-lock',
      url: 'http://localhost:4398',
      env: { DATOS: 'extremos' },
    },
  ],
});
