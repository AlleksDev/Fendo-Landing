export type EstadoPago = 'pendiente' | 'minimo' | 'pagado';

export interface Corte {
  sinIntereses: number;
  minimo: number;
}

export interface ResumenPago {
  abonado: number;
  falta: number;
  avance: number;
  estado: EstadoPago;
}

export type ErrorAbono = 'vacio' | 'excede';

/** Solo se marca Pagado cuando los abonos cubren el pago para no generar intereses. */
export function resumirPago(corte: Corte, abonos: readonly number[]): ResumenPago {
  // Se suma en centavos: 0.1 + 0.2 en pesos deja residuos que impiden liquidar.
  const centavos = abonos.reduce((total, abono) => total + Math.round(abono * 100), 0);
  const abonado = centavos / 100;
  const falta = Math.max(0, Math.round(corte.sinIntereses * 100) - centavos) / 100;
  const estado = falta === 0 ? 'pagado' : abonado >= corte.minimo ? 'minimo' : 'pendiente';
  return { abonado, falta, avance: Math.min(1, abonado / corte.sinIntereses), estado };
}

export function validarAbono(monto: number | null, falta: number): ErrorAbono | null {
  if (monto === null || monto <= 0) return 'vacio';
  return monto > falta ? 'excede' : null;
}
