import { describe, expect, it } from 'vitest';
import { tarjetas } from '@/content/ejemplos';
import { ordenarBilletera } from '@/domain/billetera';
import { calcularCiclo, calcularEspera } from '@/domain/ciclo';
import { conciliar, sumarMovimientos } from '@/domain/conciliacion';
import { formatoPesos, leerMonto } from '@/domain/dinero';
import { aTextoISO, crearFecha, formatoFecha, leerFecha } from '@/domain/fechas';
import { resumirPago, validarAbono } from '@/domain/pago';

const reglas = { diaCorte: 4, diasParaPagar: 20 };
const ciclo = (iso: string, r: Parameters<typeof calcularCiclo>[1] = reglas) => {
  const c = calcularCiclo(leerFecha(iso)!, r);
  return { corte: aTextoISO(c.corte), limite: aTextoISO(c.limite), dias: c.diasDisponibles, anterior: aTextoISO(c.corteAnterior) };
};

describe('ciclo de la compra', () => {
  it('reproduce los dos escenarios del kit de marca', () => {
    expect(ciclo('2027-06-02')).toMatchObject({ corte: '2027-06-04', limite: '2027-06-24', dias: 22 });
    expect(ciclo('2027-06-05')).toMatchObject({ corte: '2027-07-04', limite: '2027-07-24', dias: 49 });
  });
  it('incluye el día del corte en ese periodo', () => {
    expect(ciclo('2027-06-04').corte).toBe('2027-06-04');
  });
  it('usa el último día en meses cortos', () => {
    const r = { diaCorte: 31, diasParaPagar: 20 };
    expect(ciclo('2027-02-10', r)).toMatchObject({ corte: '2027-02-28', anterior: '2027-01-31' });
    expect(ciclo('2028-02-10', r).corte).toBe('2028-02-29');
  });
  it('cruza el fin de año en ambos sentidos', () => {
    expect(ciclo('2027-12-20')).toMatchObject({ corte: '2028-01-04', anterior: '2027-12-04' });
    expect(ciclo('2027-01-02')).toMatchObject({ corte: '2027-01-04', anterior: '2026-12-04' });
  });
  it('pasa sábado y domingo al lunes solo si se pide', () => {
    expect(ciclo('2027-06-05', { ...reglas, moverFinDeSemana: true }).limite).toBe('2027-07-26');
    expect(ciclo('2027-06-02', { ...reglas, diasParaPagar: 23, moverFinDeSemana: true }).limite).toBe('2027-06-28');
    expect(ciclo('2027-06-02', { ...reglas, moverFinDeSemana: true }).limite).toBe('2027-06-24');
  });
  it('calcula cuánto esperar para el siguiente periodo', () => {
    const e = calcularEspera(crearFecha(2027, 6, 2), reglas);
    expect(e.dias).toBe(3);
    expect(aTextoISO(e.ciclo.limite)).toBe('2027-07-24');
  });
});

describe('fechas y montos', () => {
  it('rechaza fechas que no existen', () => {
    for (const t of ['', '2027-02-30', '2027-13-01', '0002-06-02', 'ayer']) expect(leerFecha(t)).toBeNull();
    expect(formatoFecha(leerFecha('2027-06-02')!)).toBe('2 de junio');
    expect(formatoFecha(leerFecha('2028-01-24')!, leerFecha('2027-12-20')!)).toBe('24 de enero de 2028');
  });
  it('lee y escribe pesos', () => {
    expect(leerMonto('$1,240.50')).toBe(1240.5);
    expect(formatoPesos(1239.7)).toBe('$1,239.70');
    for (const t of ['', 'abc', '-5', '1.234', '99999999', '12,50', '1,2,3', '1e3']) expect(leerMonto(t)).toBeNull();
    expect(formatoPesos(1240)).toBe('$1,240');
    expect(formatoPesos(-80)).toBe('–$80');
  });
});

describe('pago del corte', () => {
  const corte = { sinIntereses: 1550, minimo: 310 };
  it('sigue pendiente con el mínimo y solo termina al cubrir todo', () => {
    expect(resumirPago(corte, []).estado).toBe('pendiente');
    expect(resumirPago(corte, [310])).toMatchObject({ estado: 'minimo', falta: 1240, avance: 0.2 });
    expect(resumirPago(corte, [310, 1239.5]).estado).toBe('minimo');
    expect(resumirPago(corte, [310, 1240])).toMatchObject({ estado: 'pagado', falta: 0 });
  });
  it('no deja residuos al sumar centavos', () => {
    expect(resumirPago(corte, [310, 0.1, 0.2, 0.1]).falta).toBe(1239.6);
    expect(resumirPago(corte, [310, 0.1, 0.2, 0.1, 1239.6]).estado).toBe('pagado');
  });
  it('valida el monto', () => {
    expect(validarAbono(null, 100)).toBe('vacio');
    expect(validarAbono(0, 100)).toBe('vacio');
    expect(validarAbono(101, 100)).toBe('excede');
    expect(validarAbono(100, 100)).toBeNull();
  });
});

describe('billetera y conciliación', () => {
  it('ordena por fecha, no por importe', () => {
    expect(ordenarBilletera(tarjetas).map((t) => t.alias)).toEqual(['Diario', 'Azul Principal', 'TDC Mamá', 'Mercado']);
    expect(ordenarBilletera(tarjetas, 'Luis').map((t) => t.alias)).toEqual(['Azul Principal', 'Mercado']);
  });
  it('agrega el ajuste sin tocar lo anotado', () => {
    const antes = [{ id: 'a', concepto: 'Súper', monto: 100, tipo: 'gasto' as const }];
    const despues = conciliar(antes, 180);
    expect(despues[0]).toEqual(antes[0]);
    expect(sumarMovimientos(despues)).toBe(180);
    expect(conciliar(antes, 100)).toHaveLength(1);
  });
});
