/**
 * Entrada única de los bloques con `data-aparecer`. Solo se ocultan los que aún están debajo de la pantalla:
 * sin JavaScript, con movimiento reducido o al llegar por un enlace, el contenido ya está ahí.
 */
export function iniciarEntradas() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observador = new IntersectionObserver((entradas) => {
    for (const { target, isIntersecting } of entradas) {
      if (!isIntersecting) continue;
      target.removeAttribute('data-espera');
      observador.unobserve(target);
    }
  }, { rootMargin: '100000px 0px -10% 0px' });

  for (const bloque of document.querySelectorAll('[data-aparecer]')) {
    if (bloque.getBoundingClientRect().top < innerHeight) continue;
    bloque.setAttribute('data-espera', '');
    observador.observe(bloque);
  }
}
