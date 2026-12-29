const enteros = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const conCentavos = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Pesos mexicanos: $1,240 o $1,239.70. El signo va antes del símbolo. */
export function formatoPesos(monto: number): string {
  const absoluto = Math.abs(monto);
  const formato = Number.isInteger(absoluto) ? enteros : conCentavos;
  return `${monto < 0 ? '–' : ''}$${formato.format(absoluto)}`;
}

/**
 * Acepta "1240", "1,240" y "$1,240.50". Devuelve null si no es un monto.
 * La coma solo separa millares: "12,50" se rechaza en vez de leerse como 1,250.
 */
export function leerMonto(texto: string): number | null {
  const limpio = texto.trim().replace(/^\$\s*/, '');
  if (!/^(\d{1,3}(,\d{3})+|\d+)(\.\d{1,2})?$/.test(limpio)) return null;
  const monto = Number(limpio.replaceAll(',', ''));
  return monto <= 9_999_999 ? monto : null;
}
