import type { Tarjeta } from '@/domain/billetera';
import type { Movimiento } from '@/domain/conciliacion';
import type { Corte } from '@/domain/pago';

/**
 * Mismo formato que src/content/ejemplos.ts, con los casos reales más incómodos.
 * Se ve con: DATOS=extremos npm run dev
 */
export const compraInicial = '2027-12-31';
export const reglasIniciales = { diaCorte: 31, diasParaPagar: 30 };

export const corteDeJunio: Corte = { sinIntereses: 1_234_567.89, minimo: 61_728.4 };

export const tarjetas: Tarjeta[] = [
  { id: 'largo', alias: 'Tarjeta de la remodelación de la cocina y el baño de visitas', titular: 'María Guadalupe Montserrat Villaseñor-Etchegaray', tipo: 'credito', falta: 1_234_567.89, limite: '2027-09-30' },
  { id: 'sin-espacios', alias: 'compras_departamentales_2027_principal', titular: 'jo', tipo: 'credito', falta: 0.01, limite: '2027-12-31' },
  { id: 'corto', alias: 'X', titular: 'jo', tipo: 'credito', falta: 0, limite: '2027-09-01' },
  { id: 'emoji', alias: '🏠 Casa Ñandú', titular: 'Ángel', tipo: 'debito' },
  ...Array.from({ length: 12 }, (_, i): Tarjeta => ({
    id: `extra-${i}`, alias: `Adicional ${i + 1}`, titular: 'Ángel', tipo: 'credito', falta: 99.5 * i, limite: '2027-10-15',
  })),
];

export const movimientos: Movimiento[] = [
  { id: 'a', concepto: 'Mensualidad 11 de 48 del refrigerador con garantía extendida', monto: 1_020.33, tipo: 'gasto' },
  { id: 'b', concepto: 'PAYPAL*MERCADOLIBREMEXICOSAPIDECV4029357733', monto: 0.1, tipo: 'gasto' },
  { id: 'c', concepto: 'Té', monto: 0.2, tipo: 'gasto' },
];
export const saldoDelBanco = 987.65;

export const prueba = {
  nombre: 'Almacenamiento en la nube familiar con respaldo automático de fotografías',
  cobro: 12_999.99,
  vence: '30 de septiembre',
  avisos: [
    { id: 'a', fecha: '23 sep', texto: 'Falta una semana para que termine tu prueba. ¿La sigues usando o prefieres cancelarla?' },
    { id: 'b', fecha: '27 sep', texto: 'Quedan 3 días.' },
    { id: 'c', fecha: '29 sep', texto: 'Cancela hoy.' },
  ],
};
