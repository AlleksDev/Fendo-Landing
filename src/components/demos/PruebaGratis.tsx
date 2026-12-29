import { useState } from 'react';
import { Marca } from '@/components/ui/Marca';
import { prueba } from '@/content/ejemplos';
import { formatoPesos } from '@/domain/dinero';
import css from './PruebaGratis.module.css';

export default function PruebaGratis() {
  const [cancelada, setCancelada] = useState(false);

  return (
    <div className={css.demo} data-cancelada={cancelada}>
      <div className={css.cabecera}>
        <div>
          <h4>{prueba.nombre}</h4>
          <p>La prueba termina el {prueba.vence}. Después cuesta {formatoPesos(prueba.cobro)} al mes.</p>
        </div>
        <p className={css.estado} role="status">
          <Marca tipo={cancelada ? 'pagado' : 'pendiente'} tamano={22} />
          {cancelada ? 'Cancelada, sin avisos' : 'Cancelación pendiente'}
        </p>
      </div>
      <ol className={css.avisos}>
        {prueba.avisos.map((aviso) => (
          <li key={aviso.id}>
            <span className="cifra">{aviso.fecha}</span>
            <p>{aviso.texto}</p>
          </li>
        ))}
      </ol>
      <button type="button" className="boton boton--fijo" onClick={() => setCancelada(!cancelada)}>
        {cancelada ? 'Volver a activar avisos' : 'Ya la cancelé'}
      </button>
    </div>
  );
}
