import { useId, useState, type CSSProperties } from 'react';
import { Marca } from '@/components/ui/Marca';
import { compraInicial, reglasIniciales } from '@/content/ejemplos';
import { calcularCiclo, calcularEspera, type ReglasTarjeta } from '@/domain/ciclo';
import { aTextoISO, diasEntre, formatoCorto, formatoFecha, leerFecha } from '@/domain/fechas';
import css from './Calculadora.module.css';

const leerEntero = (texto: string, min: number, max: number) => {
  const n = /^\d+$/.test(texto) ? Number(texto) : NaN;
  return n >= min && n <= max ? n : null;
};
const plural = (n: number) => `${n} ${n === 1 ? 'día' : 'días'}`;

export default function Calculadora() {
  const id = useId();
  const [compra, setCompra] = useState(compraInicial);
  const [corte, setCorte] = useState(String(reglasIniciales.diaCorte));
  const [plazo, setPlazo] = useState(String(reglasIniciales.diasParaPagar));
  const [finDeSemana, setFinDeSemana] = useState(false);

  const fecha = leerFecha(compra);
  const diaCorte = leerEntero(corte, 1, 31);
  const diasParaPagar = leerEntero(plazo, 1, 30);
  const errores = {
    compra: fecha ? null : 'Escribe una fecha completa, por ejemplo 02/06/2027.',
    corte: diaCorte ? null : 'Escribe un día del 1 al 31.',
    plazo: diasParaPagar ? null : 'Escribe un número del 1 al 30.',
  };

  const campo = (nombre: keyof typeof errores) => ({
    id: `${id}-${nombre}`,
    'aria-invalid': errores[nombre] ? true : undefined,
    'aria-describedby': errores[nombre] ? `${id}-${nombre}-error` : undefined,
  });
  const mensaje = (nombre: keyof typeof errores) =>
    errores[nombre] && <p className={css.error} id={`${id}-${nombre}-error`}>{errores[nombre]}</p>;

  const reglas = fecha && diaCorte && diasParaPagar ? { diaCorte, diasParaPagar, moverFinDeSemana: finDeSemana } : null;

  return (
    <div className={css.calculadora}>
      <form className={css.formulario} onSubmit={(e) => e.preventDefault()} noValidate>
        <div>
          <label htmlFor={`${id}-compra`}>Fecha de compra</label>
          <input type="date" min="2000-01-01" max="2099-12-31" value={compra} onChange={(e) => setCompra(e.target.value)} {...campo('compra')} />
          {mensaje('compra')}
        </div>
        <div>
          <label htmlFor={`${id}-corte`}>Día de corte de tu tarjeta</label>
          <input inputMode="numeric" autoComplete="off" maxLength={2} value={corte} onChange={(e) => setCorte(e.target.value)} {...campo('corte')} />
          {mensaje('corte')}
        </div>
        <div>
          <label htmlFor={`${id}-plazo`}>Días entre el corte y la fecha límite</label>
          <input inputMode="numeric" autoComplete="off" maxLength={2} value={plazo} onChange={(e) => setPlazo(e.target.value)} {...campo('plazo')} />
          {mensaje('plazo')}
        </div>
        <label className={css.opcion}>
          <input type="checkbox" checked={finDeSemana} onChange={(e) => setFinDeSemana(e.target.checked)} />
          <span>Si cae en fin de semana, pasar al lunes</span>
        </label>
      </form>

      <Resultado fecha={fecha} reglas={reglas} alEsperar={(nueva) => setCompra(aTextoISO(nueva))} />
    </div>
  );
}

interface ResultadoProps {
  fecha: Date | null;
  reglas: ReglasTarjeta | null;
  alEsperar: (fecha: Date) => void;
}

function Resultado({ fecha, reglas, alEsperar }: ResultadoProps) {
  const ciclo = fecha && reglas ? calcularCiclo(fecha, reglas) : null;
  const espera = fecha && reglas ? calcularEspera(fecha, reglas) : null;
  const puedeEsperar = espera !== null && leerFecha(aTextoISO(espera.fecha)) !== null;

  return (
    <div className={css.resultado}>
      {/* La región de estado nunca se desmonta, así los lectores de pantalla anuncian cada cambio. */}
      <div role="status">
        {fecha && ciclo ? (
          <>
            <p>Pagas a más tardar el</p>
            <p className={css.limite}>{formatoFecha(ciclo.limite, fecha)}</p>
            <p>
              La compra entra en el corte del {formatoFecha(ciclo.corte, fecha)}. Tienes {plural(ciclo.diasDisponibles)} para pagarla.
            </p>
          </>
        ) : (
          <p className={css.vacio}>Corrige los datos marcados para ver tu fecha de pago.</p>
        )}
      </div>

      {fecha && ciclo && <Riel fecha={fecha} {...ciclo} />}

      {fecha && espera && puedeEsperar && (
        <div className={css.espera}>
          <p>
            <strong>Si esperas {plural(espera.dias)}</strong> y compras el {formatoFecha(espera.fecha, fecha)}, pagas hasta el{' '}
            {formatoFecha(espera.ciclo.limite, fecha)}.
          </p>
          <button type="button" className="boton boton--fijo" onClick={() => alEsperar(espera.fecha)}>
            Probar esa fecha
          </button>
        </div>
      )}
    </div>
  );
}

function Riel({ fecha, corteAnterior, corte, limite }: { fecha: Date; corteAnterior: Date; corte: Date; limite: Date }) {
  const total = diasEntre(corteAnterior, limite);
  const diaCompra = diasEntre(corteAnterior, fecha);
  const diaCorte = diasEntre(corteAnterior, corte);
  const posicion = (dia: number) => ({ '--pos': (dia - 1) / (total - 1) }) as CSSProperties;

  return (
    <div className={css.riel} aria-hidden="true">
      <div className={css.pista}>
        <span className={css.marcador} style={posicion(diaCompra)}>Compra, {formatoCorto(fecha)}</span>
      </div>
      <div className={css.dias}>
        {Array.from({ length: total }, (_, i) => {
          const dia = i + 1;
          const tipo = dia === diaCorte ? 'corte' : dia === total ? 'limite' : dia >= diaCompra ? 'activo' : 'previo';
          return <i key={dia} data-tipo={tipo} data-compra={dia === diaCompra || undefined} />;
        })}
      </div>
      <div className={css.pista}>
        <span className={css.marcador} style={posicion(diaCorte)}>
          <Marca tipo="corte" tamano={16} /> Corte, {formatoCorto(corte)}
        </span>
      </div>
      <div className={css.pista}>
        <span className={css.marcador} style={posicion(total)}>
          <Marca tipo="pendiente" tamano={16} /> Límite, {formatoCorto(limite)}
        </span>
      </div>
    </div>
  );
}
