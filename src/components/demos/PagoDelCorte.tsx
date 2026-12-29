import { useId, useRef, useState, type SubmitEvent } from 'react';
import { Marca } from '@/components/ui/Marca';
import { corteDeJunio as corte } from '@/content/ejemplos';
import { formatoPesos, leerMonto } from '@/domain/dinero';
import { resumirPago, validarAbono } from '@/domain/pago';
import css from './PagoDelCorte.module.css';

const TITULOS = { pendiente: 'Pendiente', minimo: 'Mínimo registrado', pagado: 'Pagado' };

export default function PagoDelCorte() {
  const id = useId();
  const campo = useRef<HTMLInputElement>(null);
  const estadoRef = useRef<HTMLHeadingElement>(null);
  const [abonos, setAbonos] = useState<number[]>([corte.minimo]);
  const [texto, setTexto] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { falta, avance, estado } = resumirPago(corte, abonos);

  function registrar(monto: number) {
    const total = [...abonos, monto];
    setAbonos(total);
    setTexto('');
    setError(null);
    // Al liquidar desaparece el formulario, así que el foco pasa al nuevo estado.
    if (resumirPago(corte, total).estado === 'pagado') estadoRef.current?.focus();
  }

  function alEnviar(evento: SubmitEvent) {
    evento.preventDefault();
    const monto = leerMonto(texto);
    const problema = validarAbono(monto, falta);
    if (problema) {
      setError(problema === 'vacio' ? 'Escribe un monto mayor a cero, por ejemplo 1,240.50.' : `Solo faltan ${formatoPesos(falta)}. Escribe esa cantidad o menos.`);
      campo.current?.focus();
      return;
    }
    registrar(monto!);
  }

  function quitar(indice: number) {
    setAbonos(abonos.filter((_, i) => i !== indice));
    setError(null);
    estadoRef.current?.focus();
  }

  function repetir() {
    setAbonos([corte.minimo]);
    estadoRef.current?.focus();
  }

  return (
    <div className={css.demo}>
      <div className={css.estado} data-estado={estado}>
        <div className={css.marcas}>
          <Marca tipo="pendiente" tamano="100%" className={css.pendiente} />
          <Marca tipo="pagado" tamano="100%" className={css.pagado} />
        </div>
        <div>
          <h4 ref={estadoRef} tabIndex={-1}>{TITULOS[estado]}</h4>
          <div role="status">
            <p className={css.falta}>{estado === 'pagado' ? 'Nada pendiente' : `Faltan ${formatoPesos(falta)}`}</p>
            <p>
              {estado === 'pagado'
                ? 'Cubriste el corte de junio. El recordatorio se apagó.'
                : 'El recordatorio sigue activo. La fecha límite es el 24 de junio.'}
            </p>
          </div>
        </div>
        <div className={css.barra} aria-hidden="true">
          <span style={{ transform: `scaleX(${avance})` }} />
        </div>
      </div>

      <div className={css.registro}>
        <dl>
          <div><dt>Para no generar intereses</dt><dd>{formatoPesos(corte.sinIntereses)}</dd></div>
          <div><dt>Pago mínimo</dt><dd>{formatoPesos(corte.minimo)}</dd></div>
        </dl>

        <h5>Pagos registrados</h5>
        {abonos.length === 0 ? (
          <p>Aún no hay pagos. Registra el primero.</p>
        ) : (
          <ul>
            {abonos.map((abono, i) => (
              <li key={i}>
                <span className="cifra">{formatoPesos(abono)}</span>
                <button type="button" onClick={() => quitar(i)} aria-label={`Quitar el pago de ${formatoPesos(abono)}`}>Quitar</button>
              </li>
            ))}
          </ul>
        )}

        {estado === 'pagado' ? (
          <div className={css.cierre}>
            <p>Listo. Si te equivocaste, quita un pago y el pendiente vuelve.</p>
            <button type="button" className="boton boton--fijo" onClick={repetir}>Repetir el ejemplo</button>
          </div>
        ) : (
          <form onSubmit={alEnviar} noValidate>
            <label htmlFor={`${id}-monto`}>Monto del pago</label>
            <div className={css.fila}>
              <input
                ref={campo} id={`${id}-monto`} inputMode="decimal" autoComplete="off" value={texto}
                onChange={(e) => { setTexto(e.target.value); setError(null); }}
                aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined}
              />
              <button type="submit" className="boton boton--fijo">Registrar pago</button>
            </div>
            {error && <p id={`${id}-error`} role="alert" className={css.error}>{error}</p>}
            <button type="button" className={css.completo} onClick={() => registrar(falta)}>
              Registrar los {formatoPesos(falta)} que faltan
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
