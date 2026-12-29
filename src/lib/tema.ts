/** El tema inicial se aplica en Base.astro antes de pintar. Aquí solo se cambia y se recuerda. */
export function iniciarTema() {
  const raiz = document.documentElement;
  const boton = document.querySelector<HTMLButtonElement>('[data-cambiar-tema]');
  if (!boton) return;

  const reflejar = () => boton.setAttribute('aria-pressed', String(raiz.dataset.tema === 'oscuro'));
  reflejar();
  boton.addEventListener('click', () => {
    const tema = raiz.dataset.tema === 'oscuro' ? 'claro' : 'oscuro';
    const aplicar = () => {
      raiz.dataset.tema = tema;
      reflejar();
    };
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.startViewTransition && !quieto) document.startViewTransition(aplicar);
    else aplicar();
    try {
      localStorage.setItem('fendo-tema', tema);
    } catch {
      // Sin almacenamiento disponible, el cambio dura hasta recargar.
    }
  });
}
