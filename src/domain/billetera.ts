interface TarjetaBase {
  id: string;
  alias: string;
  titular: string;
}

export interface TarjetaCredito extends TarjetaBase {
  tipo: 'credito';
  falta: number;
  /** Fecha límite en formato ISO. */
  limite: string;
}

export interface TarjetaDebito extends TarjetaBase {
  tipo: 'debito';
}

export type Tarjeta = TarjetaCredito | TarjetaDebito;

export const titulares = (tarjetas: readonly Tarjeta[]) => [...new Set(tarjetas.map((t) => t.titular))];

/** Primero lo pendiente que vence antes, luego lo pagado y al final las tarjetas de débito. */
export function ordenarBilletera(tarjetas: readonly Tarjeta[], titular: string | null = null): Tarjeta[] {
  const grupo = (t: Tarjeta) => (t.tipo === 'debito' ? 2 : t.falta === 0 ? 1 : 0);
  return tarjetas
    .filter((t) => titular === null || t.titular === titular)
    .sort((a, b) => {
      if (grupo(a) !== grupo(b)) return grupo(a) - grupo(b);
      if (a.tipo === 'credito' && b.tipo === 'credito') return a.limite.localeCompare(b.limite);
      return a.alias.localeCompare(b.alias, 'es');
    });
}
