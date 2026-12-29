/**
 * Marca única que se desliza hasta el elemento elegido, en lugar de aparecer en cada uno.
 * La duración vive en el CSS de `barra`. Al colocarla por primera vez, o si cambia el tamaño, no se anima.
 */
export function crearIndicador(contenedor: HTMLElement, barra: HTMLElement) {
  let actual: HTMLElement | null = null;

  const colocar = (animar: boolean) => {
    if (!actual) return;
    barra.style.transition = animar ? '' : 'none';
    barra.style.width = `${actual.offsetWidth}px`;
    barra.style.height = `${actual.offsetHeight}px`;
    barra.style.transform = `translate(${actual.offsetLeft}px, ${actual.offsetTop}px)`;
    if (!animar) {
      void barra.offsetWidth; // Fija la posición antes de devolver la transición.
      barra.style.transition = '';
    }
  };
  new ResizeObserver(() => colocar(false)).observe(contenedor);

  return (destino: HTMLElement | null) => {
    const estabaVisible = actual !== null;
    actual = destino;
    colocar(estabaVisible);
    barra.toggleAttribute('data-visible', destino !== null);
  };
}
