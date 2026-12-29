import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function activar(page: Page, seccion: string) {
  await page.locator(`#pestana-${seccion}`).click();
  const isla = page.locator(`#${seccion} astro-island`);
  await isla.scrollIntoViewIfNeeded();
  await expect(isla).not.toHaveAttribute('ssr', /.*/);
  return page.locator(`#${seccion}`);
}

test('los peores datos no rompen ninguna pantalla', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('http://localhost:4398/');
  await expect(page.getByText('Etchegaray').first()).toBeAttached();
  await (await activar(page, 'conciliacion')).getByRole('button').click();
  await page.addStyleTag({ content: '[role=tabpanel][hidden] { display: grid !important; }' });
  for (const width of [320, 390, 768, 928, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    const cortados = await page.evaluate(() => {
      const ancho = document.documentElement.clientWidth;
      const malos = [...document.querySelectorAll('main .ficha, main .ficha *, astro-island *')]
        .filter((e) => !e.closest('svg, .solo-lector') && e.checkVisibility({ visibilityProperty: true }))
        .filter((e) => { const r = e.getBoundingClientRect(); const caja = e.closest('article')?.getBoundingClientRect(); return r.right > ancho + 1 || (caja && r.right > caja.right + 1); })
        .map((e) => `${e.tagName} ${e.textContent?.slice(0, 40)}`);
      return document.documentElement.scrollWidth > ancho ? ['página', ...malos] : malos;
    });
    expect(cortados, `${width}px`).toEqual([]);
  }
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
});

test('se puede pagar exactamente lo que falta con centavos', async ({ page }) => {
  await page.goto('/');
  const s = await activar(page, 'pago');
  const monto = s.getByLabel('Monto del pago');
  for (let i = 0; i < 3; i++) { await monto.fill('0.1'); await monto.press('Enter'); }
  await expect(s.getByRole('status')).toContainText('Faltan $1,239.70');
  await monto.fill('12,50');
  await monto.press('Enter');
  await expect(s.getByRole('alert')).toContainText('1,240.50');
  await monto.fill('1,239.70');
  await monto.press('Enter');
  await expect(s.getByRole('status')).toContainText('Nada pendiente');
  await s.getByRole('button', { name: 'Repetir el ejemplo' }).click();
  await expect(s.getByRole('status')).toContainText('Faltan $1,240');
});

test('muchos pagos y liquidar no empujan el resto de la página', async ({ page }) => {
  await page.goto('/');
  const s = await activar(page, 'pago');
  const alto = () => s.evaluate((e) => (e as HTMLElement).offsetHeight);
  const monto = s.getByLabel('Monto del pago');
  for (let i = 0; i < 30; i++) { await monto.fill('0.01'); await monto.press('Enter'); }
  const lleno = await alto();
  expect(lleno).toBeLessThan(1500);
  await s.getByRole('button', { name: /que faltan/ }).click();
  expect(Math.abs((await alto()) - lleno)).toBeLessThan(60);
});

test('la calculadora aguanta los límites del calendario', async ({ page }) => {
  await page.goto('/');
  const s = await activar(page, 'calculadora');
  const fecha = s.getByLabel('Fecha de compra');
  const estado = s.getByRole('status');
  await fecha.fill('2027-12-20');
  await expect(estado).toContainText('24 de enero de 2028');
  await fecha.fill('');
  await expect(estado).toContainText('Corrige los datos');
  await fecha.fill('2099-12-20');
  await expect(estado).toContainText('24 de enero de 2100');
  await expect(s.getByRole('button', { name: 'Probar esa fecha' })).toHaveCount(0);
});

test('el menú cabe y se desplaza en una pantalla muy baja', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 256 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Menú' }).click();
  const menu = page.locator('#menu');
  await expect.poll(() => menu.evaluate((e) => Math.round(e.getBoundingClientRect().bottom))).toBeLessThanOrEqual(256);
  await menu.getByRole('link', { name: 'Preguntas' }).click();
  await expect(page.locator('#preguntas h2')).toBeInViewport();
});

test('la billetera no salta al cambiar el filtro a mitad del movimiento', async ({ page }) => {
  await page.goto('/');
  await activar(page, 'billetera');
  const salto = await page.evaluate(async () => {
    const opcion = (n: string) => [...document.querySelectorAll('#billetera label')].find((l) => l.textContent === n) as HTMLElement;
    const arriba = () => document.querySelector('#billetera li[data-id=azul]')!.getBoundingClientRect().top;
    const cuadro = () => new Promise(requestAnimationFrame);
    opcion('Luis').click();
    await new Promise((r) => setTimeout(r, 130));
    await cuadro();
    const antes = arriba();
    opcion('Todos').click();
    await cuadro();
    return Math.abs(arriba() - antes);
  });
  // Un cuadro normal avanza pocos píxeles. Antes del arreglo saltaba 84.
  expect(salto).toBeLessThan(30);
});

test('los buscadores reciben metadatos completos', async ({ page, request }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/fechas de corte/);
  expect((await page.title()).length).toBeLessThanOrEqual(60);
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', 'https://fendo.example/');
  await expect(page.locator('h1')).toHaveCount(1);
  const grafo = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(grafo['@graph'].map((n: { '@type': string }) => n['@type'])).toEqual(['Organization', 'WebSite', 'WebPage']);
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: https://fendo.example/sitemap-index.xml');
  const mapa = await (await request.get('/sitemap-0.xml')).text();
  expect(mapa).toContain('<loc>https://fendo.example/</loc>');
  expect(mapa).not.toContain('404');
  for (const ruta of ['/compartir.png', '/icono-512.png', '/apple-touch-icon.png', '/site.webmanifest']) expect((await request.get(ruta)).status(), ruta).toBe(200);
});

test('una dirección inexistente ofrece volver y no se indexa', async ({ page }) => {
  expect((await page.goto('/no-existe'))!.status()).toBe(404);
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
  await page.getByRole('link', { name: 'Ir al inicio', exact: true }).click();
  await expect(page.locator('h1')).toHaveText('Cada tarjeta, en su lugar.');
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('el contenido se lee y se avisa qué falta', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('noscript p')).toBeVisible();
    await expect(page.locator('#calculadora [role=status]')).toContainText('24 de junio');
    await expect(page.locator('[role=tabpanel]:visible')).toHaveCount(5);
    await expect(page.locator('#glosario dt')).toHaveCount(7);
  });
});
