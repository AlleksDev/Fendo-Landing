import { useLayoutEffect, useRef } from 'react';

/** Mismos valores que --dur-* y --ease-* en tokens.css. */
const ENTRAR: KeyframeAnimationOptions = { duration: 220, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' };
const MOVER: KeyframeAnimationOptions = { duration: 300, easing: 'cubic-bezier(0.77, 0, 0.175, 1)' };

/**
 * Desliza los hijos con data-id desde donde se ven hasta su nuevo lugar (técnica FLIP).
 * Si un cambio llega a mitad del movimiento, parte de la posición visible y no salta.
 * Con movimiento reducido no hay desplazamiento: los elementos nuevos solo se aclaran.
 */
export function useReacomodo<T extends HTMLElement>(clave: string) {
  const lista = useRef<T>(null);
  const posiciones = useRef<Map<string, number> | null>(null);
  const enCurso = useRef(new WeakMap<HTMLElement, Animation>());

  useLayoutEffect(() => {
    const raiz = lista.current;
    if (!raiz) return;
    const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const antes = posiciones.current;
    const ahora = new Map<string, number>();

    for (const hijo of raiz.querySelectorAll<HTMLElement>('[data-id]')) {
      const id = hijo.dataset.id!;
      ahora.set(id, hijo.offsetTop);
      if (!antes) continue;

      const previo = antes.get(id);
      if (previo === undefined) {
        const desde = { opacity: 0, transform: reducido ? 'none' : 'scale(0.97)' };
        hijo.animate([desde, { opacity: 1, transform: 'none' }], ENTRAR);
        continue;
      }
      if (previo === hijo.offsetTop || reducido) continue;

      const { transform } = getComputedStyle(hijo);
      const avance = transform === 'none' ? 0 : new DOMMatrix(transform).m42;
      enCurso.current.get(hijo)?.cancel();
      const desde = `translateY(${previo + avance - hijo.offsetTop}px)`;
      enCurso.current.set(hijo, hijo.animate([{ transform: desde }, { transform: 'none' }], MOVER));
    }
    posiciones.current = ahora;
  }, [clave]);

  return lista;
}
