import { useState } from 'react';
import { movimientos as iniciales, saldoDelBanco } from '@/content/ejemplos';
import { calcularDiferencia, conciliar, sumarMovimientos } from '@/domain/conciliacion';
import { formatoPesos } from '@/domain/dinero';
import css from './Conciliacion.module.css';

export default function Conciliacion() {
  const [ajustado, setAjustado] = useState(false);
  const conciliados = conciliar(iniciales, saldoDelBanco);
  const movimientos = ajustado ? conciliados : iniciales;
  const anotado = sumarMovimientos(movimientos);
  const diferencia = calcularDiferencia(iniciales, saldoDelBanco);

  return (
    <div className={css.demo}>
      <dl className={css.saldos}>
        <div><dt>Anotado en Fendo</dt><dd>{formatoPesos(anotado)}</dd></div>
        <div><dt>Según tu banco</dt><dd>{formatoPesos(saldoDelBanco)}</dd></div>
      </dl>
      <ul className={css.lista}>
        {/* El ajuste ya ocupa su lugar: así puede entrar y salir sin mover nada. */}
        {conciliados.map((m) => (
          <li key={m.id} data-tipo={m.tipo} data-visible={m.tipo === 'gasto' || ajustado}>
            <span>{m.concepto}{m.tipo === 'ajuste' && (m.monto > 0 ? ', gasto que no anotaste' : ', cargo anotado de más')}</span>
            <span className="cifra">{formatoPesos(m.monto)}</span>
          </li>
        ))}
      </ul>
      <div className={css.pie}>
        <p role="status">
          {ajustado ? <><strong>Los saldos coinciden.</strong> El ajuste quedó en tu historial.</> : <strong>Hay {formatoPesos(Math.abs(diferencia))} de diferencia.</strong>}
        </p>
        <button type="button" className="boton" onClick={() => setAjustado(!ajustado)}>
          {ajustado ? 'Deshacer ajuste' : `Registrar ajuste de ${formatoPesos(diferencia)}`}
        </button>
      </div>
    </div>
  );
}
