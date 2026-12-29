import { useState } from 'react';
import { Marca } from '@/components/ui/Marca';
import { tarjetas } from '@/content/ejemplos';
import { ordenarBilletera, titulares, type Tarjeta } from '@/domain/billetera';
import { formatoPesos } from '@/domain/dinero';
import { formatoFecha, leerFecha } from '@/domain/fechas';
import { useReacomodo } from '@/lib/useReacomodo';
import css from './Billetera.module.css';

const OPCIONES = [null, ...titulares(tarjetas).sort()];

export default function Billetera() {
  const [titular, setTitular] = useState<string | null>(null);
  const visibles = ordenarBilletera(tarjetas, titular);
  const lista = useReacomodo<HTMLUListElement>(visibles.map((t) => t.id).join());

  return (
    <div>
      <fieldset className={css.filtros}>
        <legend>Ver tarjetas de</legend>
        {OPCIONES.map((opcion) => (
          <label key={opcion ?? 'todas'}>
            <input type="radio" name="titular" className="solo-lector" checked={titular === opcion} onChange={() => setTitular(opcion)} />
            <span>{opcion ?? 'Todos'}</span>
          </label>
        ))}
      </fieldset>
      <p className="solo-lector" role="status">{visibles.length} {visibles.length === 1 ? 'tarjeta' : 'tarjetas'}</p>
      <ul ref={lista} className={css.lista}>
        {visibles.map((t) => <li key={t.id} data-id={t.id}><FichaTarjeta tarjeta={t} /></li>)}
      </ul>
    </div>
  );
}

function FichaTarjeta({ tarjeta }: { tarjeta: Tarjeta }) {
  const pagada = tarjeta.tipo === 'credito' && tarjeta.falta === 0;
  const estado = tarjeta.tipo === 'debito' ? 'debito' : pagada ? 'pagado' : 'pendiente';

  return (
    <article className={`ficha ${css.tarjeta}`} data-estado={estado}>
      <div className={css.talon}>
        {estado === 'debito' ? (
          <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M3 5H21V19H3ZM3 10H21M7 15H10" /></svg>
        ) : (
          <Marca tipo={estado} tamano={34} />
        )}
      </div>
      <div className={`perforada ${css.datos}`}>
        <div>
          <h4>{tarjeta.alias}</h4>
          <p>{tarjeta.tipo === 'credito' ? 'Crédito' : 'Débito'}, {tarjeta.titular}</p>
        </div>
        <div className={css.importe}>
          {tarjeta.tipo === 'debito' ? (
            <p>Solo movimientos</p>
          ) : (
            <>
              <p className={css.monto}>{pagada ? 'Pagado' : formatoPesos(tarjeta.falta)}</p>
              <p>{pagada ? 'Vencía' : 'Vence'} el {formatoFecha(leerFecha(tarjeta.limite)!)}</p>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
