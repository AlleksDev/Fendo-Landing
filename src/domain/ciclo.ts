import { crearFecha, diasEntre, sumarDias } from './fechas';

export interface ReglasTarjeta {
  /** Día del mes en que cierra el periodo. En meses cortos se usa el último día. */
  diaCorte: number;
  /** Días entre el corte y la fecha límite de pago. */
  diasParaPagar: number;
  /** Pasa al lunes una fecha límite que cae en sábado o domingo. */
  moverFinDeSemana?: boolean;
}

export interface CicloDeCompra {
  corteAnterior: Date;
  corte: Date;
  limite: Date;
  diasDisponibles: number;
}

export interface Espera {
  dias: number;
  fecha: Date;
  ciclo: CicloDeCompra;
}

function corteDelMes(anio: number, mes: number, diaCorte: number): Date {
  const ultimoDia = new Date(Date.UTC(anio, mes, 0)).getUTCDate();
  return crearFecha(anio, mes, Math.min(diaCorte, ultimoDia));
}

function ajustarFinDeSemana(fecha: Date): Date {
  const dia = fecha.getUTCDay();
  if (dia === 6) return sumarDias(fecha, 2);
  if (dia === 0) return sumarDias(fecha, 1);
  return fecha;
}

/** Ubica una compra en su periodo. Un cargo registrado el día del corte entra en ese corte. */
export function calcularCiclo(compra: Date, reglas: ReglasTarjeta): CicloDeCompra {
  const anio = compra.getUTCFullYear();
  const mes = compra.getUTCMonth() + 1;
  const esteMes = corteDelMes(anio, mes, reglas.diaCorte);
  const entraEsteMes = compra <= esteMes;

  const corte = entraEsteMes ? esteMes : corteDelMes(anio, mes + 1, reglas.diaCorte);
  const corteAnterior = entraEsteMes ? corteDelMes(anio, mes - 1, reglas.diaCorte) : esteMes;
  const sinAjuste = sumarDias(corte, reglas.diasParaPagar);
  const limite = reglas.moverFinDeSemana ? ajustarFinDeSemana(sinAjuste) : sinAjuste;

  return { corteAnterior, corte, limite, diasDisponibles: diasEntre(compra, limite) };
}

/** Qué pasa si la compra se hace el día siguiente al corte. */
export function calcularEspera(compra: Date, reglas: ReglasTarjeta): Espera {
  const fecha = sumarDias(calcularCiclo(compra, reglas).corte, 1);
  return { dias: diasEntre(compra, fecha), fecha, ciclo: calcularCiclo(fecha, reglas) };
}
