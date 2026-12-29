import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const REGLAS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

/** Las demostraciones se activan al entrar en pantalla. */
async function activar(page: Page, seccion: string) {
  await page.locator(`#pestana-${seccion}`).click();
  const isla = page.locator(`#${seccion} astro-island`);
  await isla.scrollIntoViewIfNeeded();
  await expect(isla).not.toHaveAttribute('ssr', /.*/);
  return page.locator(`#${seccion}`);
}

async function violaciones(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(REGLAS).analyze();
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`);
}

test.beforeEach(async ({ page }) => {
  const errores: string[] = [];
  page.on('pageerror', (e) => errores.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
  await page.goto('/');
  (page as Page & { errores: string[] }).errores = errores;
});
test.afterEach(({ page }) => {
  expect((page as Page & { errores: string[] }).errores).toEqual([]);
});

for (const tema of ['light', 'dark'] as const) {
  test(`accesibilidad sin fallas de axe en tema ${tema}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: tema, reducedMotion: 'reduce' });
    await page.reload();
    expect(await violaciones(page)).toEqual([]);

    // Se repite con errores, estados finales y preguntas abiertas.
    const calculadora = await activar(page, 'calculadora');
    await calculadora.getByLabel('Día de corte de tu tarjeta').fill('40');
    await page.waitForTimeout(400);
    expect(await violaciones(page)).toEqual([]);
    for (const [id, boton] of [['pago', 'Registrar pago'], ['conciliacion', /ajuste/], ['pruebas', /cancelé/], ['billetera', null]] as const) {
      const panel = await activar(page, id);
      if (boton) await panel.getByRole('button', { name: boton }).click();
      await page.waitForTimeout(400);
      expect(await violaciones(page), id).toEqual([]);
    }
    const pago = await activar(page, 'pago');
    await page.locator('details').evaluateAll((lista) => lista.forEach((d) => d.setAttribute('open', '')));
    await page.waitForTimeout(500);
    expect(await violaciones(page)).toEqual([]);
    await pago.getByRole('button', { name: /que faltan/ }).click();
    await page.waitForTimeout(500);
    expect(await violaciones(page)).toEqual([]);
  });
}

test('no hay desbordes entre 320 y 1920 px', async ({ page }) => {
  // Se muestran todos los paneles para medirlos de una vez.
  await page.addStyleTag({ content: '[role=tabpanel][hidden] { display: grid !important; }' });
  for (const width of [320, 390, 640, 768, 928, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    const cortados = await page.evaluate(() => {
      const ancho = document.documentElement.clientWidth;
      const malos = [...document.querySelectorAll('main :is(h1,h2,h3,p,a,button,input,dd,dt,label), header a, footer a')]
        .filter((e) => !e.closest('.solo-lector') && !e.classList.contains('solo-lector') && e.checkVisibility({ visibilityProperty: true }))
        .filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > ancho + 1 || r.left < -1 || e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline' && e.tagName !== 'INPUT'); })
        .map((e) => `${e.tagName} ${e.textContent?.slice(0, 40)}`);
      return document.documentElement.scrollWidth > ancho ? ['página', ...malos] : malos;
    });
    expect(cortados, `${width}px`).toEqual([]);
  }
});

test('el texto al 200% no ensancha la página', async ({ page }) => {
  await page.addStyleTag({ content: '[role=tabpanel][hidden] { display: grid !important; }' });
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 700 });
    await page.addStyleTag({ content: 'html { font-size: 32px; }' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${width}px`).toBe(width);
  }
});

test('la calculadora cambia de periodo, avisa errores y se recupera', async ({ page }) => {
  const s = await activar(page, 'calculadora');
  await expect(s.getByRole('status')).toContainText('24 de junio');
  await s.getByRole('button', { name: 'Probar esa fecha' }).click();
  await expect(s.getByLabel('Fecha de compra')).toHaveValue('2027-06-05');
  await expect(s.getByRole('status')).toContainText('24 de julio');
  await s.getByLabel('Si cae en fin de semana').check();
  await expect(s.getByRole('status')).toContainText('26 de julio');

  const corte = s.getByLabel('Día de corte de tu tarjeta');
  await corte.fill('0');
  await expect(corte).toHaveAttribute('aria-invalid', 'true');
  await expect(s.getByText('Escribe un día del 1 al 31.')).toBeVisible();
  await corte.fill('31');
  await expect(s.getByRole('status')).toContainText('corte del 30 de junio');
});

test('el pago solo termina al cubrir el total y el foco no se pierde', async ({ page }) => {
  const s = await activar(page, 'pago');
  await expect(s.getByRole('status')).toContainText('Faltan $1,240');
  const monto = s.getByLabel('Monto del pago');
  await monto.fill('5000');
  await monto.press('Enter');
  await expect(s.getByRole('alert')).toContainText('Solo faltan $1,240');
  await expect(monto).toBeFocused();
  await monto.fill('240');
  await monto.press('Enter');
  await expect(s.getByRole('status')).toContainText('Faltan $1,000');
  await s.getByRole('button', { name: 'Registrar los $1,000 que faltan' }).click();
  await expect(s.getByRole('heading', { name: 'Pagado', exact: true })).toBeFocused();
  await s.getByRole('button', { name: 'Quitar el pago de $1,000' }).click();
  await expect(s.getByRole('status')).toContainText('Faltan $1,000');
});

test('la billetera filtra con teclado y conserva el orden por fecha', async ({ page }) => {
  const s = await activar(page, 'billetera');
  await expect(s.locator('li h4')).toHaveText(['Diario', 'Azul Principal', 'TDC Mamá', 'Mercado']);
  await s.getByRole('radio', { name: 'Todos' }).focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(s.getByRole('radio', { name: 'Luis' })).toBeChecked();
  await expect(s.locator('li h4')).toHaveText(['Azul Principal', 'Mercado']);
});

test('el ajuste cuadra el saldo y los avisos se detienen', async ({ page }) => {
  const c = await activar(page, 'conciliacion');
  await c.getByRole('button', { name: 'Registrar ajuste de $80' }).click();
  await expect(c.getByRole('status')).toContainText('Los saldos coinciden');
  await c.getByRole('button', { name: 'Deshacer ajuste' }).click();
  await expect(c.getByRole('status')).toContainText('$80 de diferencia');

  const p = await activar(page, 'pruebas');
  await p.getByRole('button', { name: 'Ya la cancelé' }).click();
  await expect(p.getByRole('status')).toContainText('Cancelada');
});

test('las preguntas abren con teclado y el tema se recuerda', async ({ page }) => {
  await page.locator('#preguntas summary', { hasText: 'descargar' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Todavía no. Estamos definiendo')).toBeVisible();
  const raiz = page.locator('html');
  const inicial = await raiz.getAttribute('data-tema');
  await page.getByRole('button', { name: 'Modo oscuro' }).click();
  await expect(raiz).not.toHaveAttribute('data-tema', inicial!);
  const elegido = await raiz.getAttribute('data-tema');
  await page.reload();
  await expect(raiz).toHaveAttribute('data-tema', elegido!);
});

test('todos los enlaces internos llegan a una sección', async ({ page }) => {
  const rotos = await page.locator('a[href*="#"]').evaluateAll((enlaces) =>
    enlaces.map((a) => (a as HTMLAnchorElement).hash).filter((h) => !document.querySelector(h)));
  expect(rotos).toEqual([]);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Saltar al contenido' })).toBeFocused();
});

test('el menú móvil cierra con Escape y al elegir', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Solo existe en pantallas angostas');
  const boton = page.getByRole('button', { name: 'Menú' });
  const enlace = page.getByLabel('Principal').getByRole('link', { name: 'Glosario' });
  await expect(enlace).toBeHidden();
  await boton.click();
  await expect(enlace).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(enlace).toBeHidden();
  await expect(boton).toBeFocused();
  await boton.click();
  await enlace.click();
  await expect(enlace).toBeHidden();
  await expect(page.locator('#glosario h2')).toBeInViewport();
});

test('sin animaciones cuando se pide movimiento reducido', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test('las funciones se recorren con teclado y se abren desde un enlace', async ({ page }) => {
  const visible = page.locator('[role=tabpanel]:visible:not([data-sale])');
  await page.getByRole('tab', { name: 'Fecha de pago' }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('tab', { name: 'Pruebas gratis' })).toBeFocused();
  await expect(visible).toHaveAttribute('id', 'pruebas');
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowRight');
  await expect(visible).toHaveCount(1);
  await expect(visible).toHaveAttribute('id', 'pago');

  // El botón de la portada lleva a la calculadora aunque haya otra función abierta.
  await page.locator('#inicio').getByRole('link', { name: 'Calcular una fecha de pago' }).click();
  await expect(visible).toHaveAttribute('id', 'calculadora');
  await expect(page.locator('#calculadora h3')).toBeInViewport();
  await page.goto('/?directo#conciliacion');
  await expect(visible).toHaveAttribute('id', 'conciliacion');
  await expect(page.locator('#conciliacion h3')).toBeInViewport();
});

test('el menú señala la sección activa y no se detiene en el camino', async ({ page, isMobile }) => {
  const menu = page.getByLabel('Principal');
  const activo = menu.locator('[aria-current]');
  await expect(activo).toHaveCount(0);
  for (const [id, nombre] of [['que-es', 'Qué es Fendo'], ['senales', 'Qué es Fendo'], ['funciones', 'Funciones'], ['glosario', 'Glosario']]) {
    await page.locator(`#${id}`).evaluate((e) => window.scrollTo({ top: e.getBoundingClientRect().top + scrollY + 50, behavior: 'instant' }));
    await expect(activo).toHaveText(nombre);
  }
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await expect(activo).toHaveCount(0);

  if (isMobile) await page.getByRole('button', { name: 'Menú' }).click();
  await page.evaluate(() => {
    const vistos: string[] = [];
    Object.assign(window, { vistos });
    new MutationObserver(() => { const a = document.querySelector('header [aria-current]'); if (a) vistos.push(a.textContent!); })
      .observe(document.querySelector('header')!, { attributes: true, attributeFilter: ['aria-current'], subtree: true });
  });
  await menu.getByRole('link', { name: 'Qué es Fendo' }).click();
  await expect(page.locator('#que-es h2')).toBeInViewport();
  await page.waitForTimeout(1600);
  await expect(activo).toHaveText('Qué es Fendo');
  expect(await page.evaluate(() => [...new Set((window as unknown as { vistos: string[] }).vistos)])).toEqual(['Qué es Fendo']);
});

test('cambiar de función muy rápido termina en un solo panel', async ({ page }) => {
  await page.locator('#funciones').scrollIntoViewIfNeeded();
  await page.evaluate(async () => {
    for (const id of ['pago', 'pruebas', 'billetera', 'calculadora', 'conciliacion']) {
      document.getElementById(`pestana-${id}`)!.click();
      await new Promise((r) => setTimeout(r, 70));
    }
  });
  const visibles = page.locator('[role=tabpanel]:visible');
  await expect(visibles).toHaveCount(1);
  await expect(visibles).toHaveAttribute('id', 'conciliacion');
  await expect(page.locator('[role=tabpanel][inert], [data-sale]')).toHaveCount(0);
  const { carpeta, panel } = await page.evaluate(() => ({ carpeta: document.querySelector<HTMLElement>('[data-carpeta]')!.offsetHeight, panel: document.getElementById('conciliacion')!.offsetHeight }));
  await expect.poll(() => page.evaluate(() => document.querySelector<HTMLElement>('[data-carpeta]')!.getAnimations().length)).toBe(0);
  expect(await page.evaluate(() => document.querySelector<HTMLElement>('[data-carpeta]')!.offsetHeight), `antes ${carpeta}`).toBe(panel);
});

test('las entradas no dejan nada oculto', async ({ page }) => {
  expect(await page.locator('[data-espera]').count()).toBeGreaterThan(5);
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await expect(page.locator('[data-espera]')).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await expect(page.locator('[data-espera]')).toHaveCount(0);
});

test('la ficha señalada se levanta sin perder el puntero', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Necesita un puntero');
  await page.waitForTimeout(1200);
  const punto = await page.locator('.zona-0').evaluate((e) => {
    const p = new DOMPoint(120, 450 - 300).matrixTransform((e as SVGPathElement).getScreenCTM()!);
    return { x: p.x, y: p.y };
  });
  const arriba = () => page.locator('.capa-0 svg').evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).m42);
  await page.mouse.move(punto.x, punto.y);
  await expect.poll(arriba).toBeLessThan(-20);
  await page.waitForTimeout(500);
  expect(await arriba()).toBeLessThan(-20);
  await page.mouse.move(5, 300);
  await expect.poll(arriba).toBe(0);
});
