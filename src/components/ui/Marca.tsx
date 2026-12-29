export type TipoMarca = 'corte' | 'pendiente' | 'pagado';

interface Props {
  tipo: TipoMarca;
  tamano?: number | string;
  className?: string;
}

/** Los tres estados de Señal. Son decorativos: el nombre del estado siempre va escrito al lado. */
export function Marca({ tipo, tamano = 24, className }: Props) {
  return (
    <svg viewBox="-26 -26 52 52" width={tamano} height={tamano} fill="currentColor" aria-hidden="true" className={className}>
      {tipo === 'corte' && <path d="M-22 -20Q-22 -22 -20 -22H-3V22H-20Q-22 22 -22 20ZM3 -22H20Q22 -22 22 -20V20Q22 22 20 22H3Z" />}
      {tipo === 'pendiente' && (
        <path fillRule="evenodd" d="M0 -24A24 24 0 0 1 0 24A24 24 0 0 1 0 -24ZM0 -18A18 18 0 0 1 0 18Z" />
      )}
      {tipo === 'pagado' && <path d="M-24 0L-7 17L24 -17" fill="none" stroke="currentColor" strokeWidth="10" />}
    </svg>
  );
}
