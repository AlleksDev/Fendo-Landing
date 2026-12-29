export interface Movimiento {
  id: string;
  concepto: string;
  monto: number;
  tipo: 'gasto' | 'ajuste';
}

export const sumarMovimientos = (movimientos: readonly Movimiento[]) =>
  movimientos.reduce((total, m) => total + Math.round(m.monto * 100), 0) / 100;

export const calcularDiferencia = (movimientos: readonly Movimiento[], saldoReal: number) =>
  Math.round((saldoReal - sumarMovimientos(movimientos)) * 100) / 100;

/** Agrega la diferencia como un movimiento nuevo. Los registros anteriores no cambian. */
export function conciliar(movimientos: readonly Movimiento[], saldoReal: number): Movimiento[] {
  const diferencia = calcularDiferencia(movimientos, saldoReal);
  if (diferencia === 0) return [...movimientos];
  return [
    ...movimientos,
    { id: `ajuste-${movimientos.length}`, concepto: 'Ajuste', monto: diferencia, tipo: 'ajuste' },
  ];
}
