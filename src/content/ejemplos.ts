import type { Tarjeta } from '@/domain/billetera';
import type { Movimiento } from '@/domain/conciliacion';
import type { Corte } from '@/domain/pago';

/** Datos ficticios compartidos por las demostraciones. Los importes vienen del manual de Señal. */
export const compraInicial = '2027-06-02';
export const reglasIniciales = { diaCorte: 4, diasParaPagar: 20 };

export const corteDeJunio: Corte = { sinIntereses: 1550, minimo: 310 };

export const tarjetas: Tarjeta[] = [
  { id: 'azul', alias: 'Azul Principal', titular: 'Luis', tipo: 'credito', falta: 4860, limite: '2027-07-08' },
  { id: 'mercado', alias: 'Mercado', titular: 'Luis', tipo: 'debito' },
  { id: 'mama', alias: 'TDC Mamá', titular: 'Mamá', tipo: 'credito', falta: 0, limite: '2027-06-18' },
  { id: 'diario', alias: 'Diario', titular: 'Ana', tipo: 'credito', falta: 1240, limite: '2027-06-24' },
];

export const movimientos: Movimiento[] = [
  { id: 'super', concepto: 'Supermercado', monto: 315, tipo: 'gasto' },
  { id: 'transporte', concepto: 'Transporte', monto: 80, tipo: 'gasto' },
  { id: 'farmacia', concepto: 'Farmacia', monto: 240, tipo: 'gasto' },
];
export const saldoDelBanco = 715;

export const prueba = {
  nombre: 'Música en línea',
  cobro: 129,
  vence: '18 de junio',
  avisos: [
    { id: 'a', fecha: '11 jun', texto: 'Falta una semana. ¿La sigues usando?' },
    { id: 'b', fecha: '15 jun', texto: 'Quedan 3 días para cancelar.' },
    { id: 'c', fecha: '17 jun', texto: 'Cancela hoy. Mañana se cobra.' },
  ],
};
