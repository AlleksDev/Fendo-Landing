/** Fechas de calendario sin hora. Se calculan en UTC para que la zona horaria no mueva el día. */
const DIA_MS = 86_400_000;
const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

export const crearFecha = (anio: number, mes: number, dia: number) => new Date(Date.UTC(anio, mes - 1, dia));

export const sumarDias = (fecha: Date, dias: number) => new Date(fecha.getTime() + dias * DIA_MS);

export const diasEntre = (desde: Date, hasta: Date) => Math.round((hasta.getTime() - desde.getTime()) / DIA_MS);

/** Lee "2027-06-02". Devuelve null si el texto no es una fecha real entre 2000 y 2099. */
export function leerFecha(texto: string): Date | null {
  const partes = /^(20\d{2})-(\d{2})-(\d{2})$/.exec(texto);
  if (!partes) return null;
  const [anio, mes, dia] = partes.slice(1).map(Number);
  const fecha = crearFecha(anio, mes, dia);
  return fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === dia ? fecha : null;
}

export const aTextoISO = (fecha: Date) => fecha.toISOString().slice(0, 10);

/** "24 de enero". Agrega el año cuando es distinto al de la fecha de referencia. */
export function formatoFecha(fecha: Date, referencia: Date = fecha): string {
  const anio = fecha.getUTCFullYear();
  const texto = `${fecha.getUTCDate()} de ${MESES[fecha.getUTCMonth()]}`;
  return anio === referencia.getUTCFullYear() ? texto : `${texto} de ${anio}`;
}

export const formatoCorto = (fecha: Date) => `${fecha.getUTCDate()} ${MESES[fecha.getUTCMonth()].slice(0, 3)}`;
