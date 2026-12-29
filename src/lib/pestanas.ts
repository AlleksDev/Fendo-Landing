import { crearIndicador } from './indicador';

/** Mismos valores que --dur-* y --ease-* en tokens.css. */
const SALIR: KeyframeAnimationOptions = { duration: 160, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' };
const ENTRAR: KeyframeAnimationOptions = { duration: 300, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' };
const MOVER: KeyframeAnimationOptions = { duration: 300, easing: 'cubic-bezier(0.77, 0, 0.175, 1)' };

/** Pestañas con flechas, Inicio y Fin. Un enlace a `#id` de un panel abre su pestaña antes de desplazarse. */
export function iniciarPestanas() {
  const lista = document.querySelector<HTMLElement>('[data-pestanas]');
  const carpeta = document.querySelector<HTMLElement>('[data-carpeta]');
  const barra = lista?.querySelector<HTMLElement>('[data-barra]');
  if (!lista || !carpeta || !barra) return;
  const pestanas = [...lista.querySelectorAll<HTMLButtonElement>('[role=tab]')];
  const panelDe = (pestana: Element) => document.getElementById(pestana.getAttribute('aria-controls')!)!;
  const mover = crearIndicador(lista, barra);
  const reducido = matchMedia('(prefers-reduced-motion: reduce)');

  let abierta = pestanas.find((p) => p.getAttribute('aria-selected') === 'true')!;
  let terminarSalida = () => {};
  let altura: Animation | undefined;
  mover(abierta);
  lista.toggleAttribute('data-lista', true);

  const elegir = (elegida: HTMLButtonElement, animar = true) => {
    if (elegida === abierta) return;
    const anterior = abierta;
    abierta = elegida;
    const sale = panelDe(anterior);
    const entra = panelDe(elegida);
    const altoVisible = carpeta.offsetHeight;

    // Si el cambio llega a mitad de otro, el panel que salía se retira y la altura sigue desde donde va.
    terminarSalida();
    altura?.cancel();
    for (const [pestana, activa] of [[anterior, false], [elegida, true]] as const) {
      pestana.setAttribute('aria-selected', String(activa));
      pestana.tabIndex = activa ? 0 : -1;
    }
    mover(elegida);
    entra.hidden = false;

    if (!animar || reducido.matches) {
      sale.hidden = true;
      return;
    }

    sale.inert = true;
    sale.setAttribute('data-sale', '');
    const lado = pestanas.indexOf(elegida) > pestanas.indexOf(anterior) ? 1 : -1;
    const salida = sale.animate([{ opacity: 1 }, { opacity: 0, transform: `translateX(${-12 * lado}px)` }], { ...SALIR, fill: 'forwards' });
    const entrada = entra.animate([{ opacity: 0, transform: `translateX(${24 * lado}px)` }, { opacity: 1, transform: 'none' }], ENTRAR);
    terminarSalida = () => {
      terminarSalida = () => {};
      salida.cancel();
      entrada.cancel();
      sale.inert = false;
      sale.removeAttribute('data-sale');
      sale.hidden = true;
    };
    const terminar = terminarSalida;
    entrada.onfinish = () => terminar === terminarSalida && terminar();
    altura = carpeta.animate([{ height: `${altoVisible}px`, overflow: 'clip' }, { height: `${entra.offsetHeight}px`, overflow: 'clip' }], MOVER);
  };
  const abrirAncla = (hash: string) => {
    const pestana = pestanas.find((p) => `#${p.getAttribute('aria-controls')}` === hash);
    // Sin animación: el desplazamiento necesita medir la posición final.
    if (pestana) elegir(pestana, false);
    return pestana;
  };

  lista.addEventListener('click', (e) => {
    const pestana = (e.target as Element).closest<HTMLButtonElement>('[role=tab]');
    if (pestana) elegir(pestana);
  });
  lista.addEventListener('keydown', (e) => {
    const actual = pestanas.indexOf(document.activeElement as HTMLButtonElement);
    const total = pestanas.length;
    const destino = { ArrowRight: (actual + 1) % total, ArrowLeft: (actual - 1 + total) % total, Home: 0, End: total - 1 }[e.key];
    if (actual < 0 || destino === undefined) return;
    e.preventDefault();
    elegir(pestanas[destino]);
    pestanas[destino].focus();
  });

  // En captura: el panel ya es visible cuando el navegador sigue el enlace.
  document.addEventListener('click', (e) => {
    const enlace = (e.target as Element).closest<HTMLAnchorElement>('a[href*="#"]');
    if (enlace && enlace.pathname === location.pathname) abrirAncla(enlace.hash);
  }, true);
  const alCambiarAncla = () => {
    const pestana = abrirAncla(location.hash);
    if (pestana) panelDe(pestana).scrollIntoView();
  };
  window.addEventListener('hashchange', alCambiarAncla);
  if (location.hash) alCambiarAncla();
}
