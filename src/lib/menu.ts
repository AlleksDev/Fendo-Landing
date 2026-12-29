/** Menú móvil: se cierra al elegir un enlace, con Escape, al salir con el teclado o al tocar fuera. */
export function iniciarMenu() {
  const boton = document.querySelector<HTMLButtonElement>('[data-abrir-menu]');
  const menu = document.getElementById('menu');
  if (!boton || !menu) return;

  const abierto = () => boton.getAttribute('aria-expanded') === 'true';
  const cambiar = (abrir: boolean) => {
    boton.setAttribute('aria-expanded', String(abrir));
    menu.toggleAttribute('data-abierto', abrir);
  };

  boton.addEventListener('click', () => cambiar(!abierto()));
  menu.addEventListener('click', (e) => {
    if ((e.target as Element).closest('a')) cambiar(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && abierto()) {
      cambiar(false);
      boton.focus();
    }
  });
  const siEstaFuera = (e: Event) => {
    const destino = e.target as Node;
    if (abierto() && !menu.contains(destino) && !boton.contains(destino)) cambiar(false);
  };
  document.addEventListener('pointerdown', siEstaFuera);
  document.addEventListener('focusin', siEstaFuera);
}
