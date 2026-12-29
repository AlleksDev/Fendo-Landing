export const senales = [
  {
    marca: 'corte', tono: 'negro', nombre: 'Corte',
    texto: 'Aquí cierra el periodo. Lo que compres después se paga hasta el siguiente.',
  },
  {
    marca: 'pendiente', tono: 'senal', nombre: 'Pendiente',
    texto: 'Todavía falta dinero por cubrir. Sigue así aunque ya hayas registrado el mínimo.',
  },
  {
    marca: 'pagado', tono: 'petroleo', nombre: 'Pagado',
    texto: 'Registraste el pago completo del corte. El recordatorio se apaga.',
  },
] as const;

export const pasos = [
  { titulo: 'Agrega tus tarjetas', texto: 'Ponles un alias y copia de tu estado de cuenta el día de corte y la fecha límite de pago.' },
  { titulo: 'Anota gastos y pagos', texto: 'Escribe el monto y elige una categoría. También puedes registrar compras a meses sin intereses.' },
  { titulo: 'Recibe avisos a tiempo', texto: 'Fendo te recuerda cada fecha y no deja de avisar hasta que registres el pago completo del corte.' },
];

/** Una pestaña por función. El `id` también es el ancla: /#calculadora abre esa pestaña. */
export const funciones = {
  calculadora: {
    pestana: 'Fecha de pago',
    titulo: '¿Cuándo pago lo que compro hoy?',
    texto: 'Comprar antes o después de la fecha de corte cambia tu fecha límite de pago. Prueba con los datos de tu tarjeta de crédito.',
    nota: 'Es una estimación. Los datos se quedan en esta página y no se guardan. Confirma la fecha en tu estado de cuenta.',
  },
  pago: {
    pestana: 'Pago del corte',
    titulo: 'Pagar el mínimo no termina el pendiente',
    texto: 'Con el mínimo evitas el atraso, pero el resto genera intereses. El recordatorio sigue hasta que registres el pago completo.',
    nota: 'Registrar un pago en Fendo no mueve dinero.',
  },
  billetera: {
    pestana: 'Mis tarjetas',
    titulo: 'Lo que vence antes va primero',
    texto: 'Reúne crédito y débito de distintos bancos, y separa tus tarjetas de las de tu familia. Azul Principal debe más, pero Diario vence antes y por eso aparece arriba.',
  },
  conciliacion: {
    pestana: 'Ajustar saldo',
    titulo: '¿Olvidaste anotar un gasto? Haz un ajuste',
    texto: 'Compara tu saldo con el del banco. Si no coinciden, guarda la diferencia como un movimiento más. Lo que ya habías anotado no cambia.',
  },
  pruebas: {
    pestana: 'Pruebas gratis',
    titulo: 'Cancela la prueba gratis antes de que te cobren',
    texto: 'Anota cuándo termina y recibe varios avisos antes del cobro. Se detienen cuando marcas que ya la cancelaste.',
    nota: 'Fendo te avisa. La cancelación se hace en el servicio que contrataste.',
  },
} as const;

export type IdFuncion = keyof typeof funciones;

export const glosario = [
  { termino: 'Corte', texto: 'El día en que el banco cierra el periodo y suma lo que gastaste.' },
  { termino: 'Fecha límite de pago', texto: 'El último día para pagar ese periodo sin atrasarte.' },
  { termino: 'Saldo al corte', texto: 'Lo que debías en total el día en que cerró el periodo.' },
  { termino: 'Pago mínimo', texto: 'Lo menos que puedes pagar para no caer en atraso. El resto sigue generando intereses.' },
  { termino: 'Pago para no generar intereses', texto: 'La cantidad que cubre el periodo completo. Es la que conviene buscar en tu estado de cuenta.' },
  { termino: 'Meses sin intereses (MSI)', texto: 'Una compra dividida en mensualidades iguales. Cada una se suma al pago del mes.' },
  { termino: 'CAT', texto: 'Costo Anual Total. Reúne intereses, comisiones y otros cargos en un porcentaje para comparar créditos.' },
];

export const preguntas = [
  { pregunta: '¿Ya puedo descargar Fendo?', respuesta: 'Todavía no. Estamos definiendo la primera versión de la app móvil. Mientras tanto puedes usar la calculadora de esta página.' },
  { pregunta: '¿Tengo que conectar mi banco?', respuesta: 'No. Fendo funciona con lo que tú anotas. No pide tus claves bancarias.' },
  { pregunta: '¿Puedo pagar mi tarjeta desde Fendo?', respuesta: 'No. Pagas como siempre, desde tu banco, y luego registras el pago en Fendo para apagar el recordatorio.' },
  { pregunta: '¿Qué pasa si olvido anotar un gasto?', respuesta: 'Escribes el saldo que ves en tu banco y Fendo guarda la diferencia como un ajuste. No tienes que buscar cada ticket.' },
  { pregunta: '¿Las fechas son exactas?', respuesta: 'Son estimaciones hechas con los datos que escribes. Un cargo puede tardar en registrarse y cambiar de periodo, así que confirma siempre en tu estado de cuenta.' },
  { pregunta: '¿Sirve para tarjetas de mi familia?', respuesta: 'Sí. Cada tarjeta lleva un alias y, si quieres, el nombre de su titular. Después puedes filtrar por persona.' },
];

export const planes = [
  { titulo: 'Captura en un toque', texto: 'Confirmar un gasto desde una notificación del teléfono o un widget, donde el sistema lo permita.' },
  { titulo: 'Próximos cobros en una sola vista', texto: 'Mensualidades, cargos recurrentes y pruebas sin cancelar, sumados en una misma proyección.' },
  { titulo: 'Cursos cortos', texto: 'Lecciones breves para situaciones reales, como leer un estado de cuenta o negociar una anualidad.' },
  { titulo: 'Modo Kids', texto: 'Metas y alcancías virtuales para practicar la diferencia entre esperar y comprar ya.' },
];
