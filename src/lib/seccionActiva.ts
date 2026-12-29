import { crearIndicador } from './indicador';

/** Señala en el menú la sección que cruza el centro de la pantalla. `data-parte-de` la agrupa con otra. */
export function iniciarSeccionActiva() {
  const lista = document.querySelector<HTMLElement>('[data-secciones]');
  const barra = lista?.querySelector<HTMLElement>('[data-barra]');
  if (!lista || !barra) return;

  const enlaces = new Map([...lista.querySelectorAll('a')].map((a) => [a.hash.slice(1), a]));
  const secciones = document.querySelectorAll<HTMLElement>('main > section');
  const mover = crearIndicador(lista, barra);
  let enVista: HTMLAnchorElement | null = null;
  let mostrada: HTMLAnchorElement | null = null;
  let viajando = false;

  const mostrar = (enlace: HTMLAnchorElement | null) => {
    if (enlace === mostrada) return;
    mostrada?.removeAttribute('aria-current');
    enlace?.setAttribute('aria-current', 'true');
    mostrada = enlace;
    mover(enlace);
  };

  const observador = new IntersectionObserver((entradas) => {
    for (const { target, isIntersecting } of entradas) {
      const seccion = target as HTMLElement;
      const enlace = enlaces.get(seccion.dataset.parteDe ?? seccion.id) ?? null;
      if (isIntersecting) enVista = enlace;
    }
    if (!viajando) mostrar(enVista);
  }, { rootMargin: '-45% 0px -55% 0px' });
  secciones.forEach((s) => observador.observe(s));

  // Al elegir un enlace, la marca va directo a su destino sin detenerse en cada sección del camino.
  let reloj = 0;
  const llegar = () => {
    clearTimeout(reloj);
    viajando = false;
    mostrar(enVista);
  };
  lista.addEventListener('click', (e) => {
    const enlace = (e.target as Element).closest('a');
    if (!enlace || !document.getElementById(enlace.hash.slice(1))) return;
    viajando = true;
    mostrar(enlace);
    clearTimeout(reloj);
    reloj = window.setTimeout(llegar, 1500);
  });
  // Un desplazamiento anterior también puede terminar aquí: solo cuenta el que llegó al destino.
  document.addEventListener('scrollend', () => viajando && enVista === mostrada && llegar());
}
