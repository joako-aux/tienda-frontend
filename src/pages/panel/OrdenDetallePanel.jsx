import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import * as boletas from '../../services/boletaService';
import { mensajeError } from '../../api/axios';
import { formatoCLP, formatoFecha } from '../../utils/precios';
import BotonConfirmar from '../../components/BotonConfirmar';

const ESTADOS = ['PAGADA', 'DESPACHADA', 'ENTREGADA', 'ANULADA'];

/** Detalle de una orden. ADMIN puede cambiar el estado o eliminarla; VENDEDOR solo la ve. */
export default function OrdenDetallePanel({ base, soloLectura = false }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [b, setB] = useState(null);
  const [estado, setEstado] = useState('');
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  useEffect(() => {
    boletas
      .obtener(id)
      .then((data) => {
        setB(data);
        setEstado(data.estado);
      })
      .catch((e) => setError(mensajeError(e, 'Orden no encontrada')));
  }, [id]);

  const guardarEstado = async () => {
    setError('');
    setOk('');
    try {
      const data = await boletas.cambiarEstado(id, estado);
      setB(data);
      setOk(`Estado cambiado a ${data.estado}`);
    } catch (e) {
      setError(mensajeError(e));
    }
  };

  const eliminar = async () => {
    try {
      await boletas.eliminar(id);
      navigate(`${base}/ordenes`);
    } catch (e) {
      setError(mensajeError(e));
    }
  };

  return (
    <>
      <Link className="volver" to={`${base}/ordenes`}>← Volver a órdenes</Link>
      {error && <p className="error" role="alert">{error}</p>}
      {ok && <p className="ok" role="status">{ok}</p>}
      {b && (
        <>
          <div className="panel__cabecera">
            <h1>Orden N° {b.idBoleta}</h1>
            <span className={`estado estado--${b.estado.toLowerCase()}`}>{b.estado}</span>
          </div>
          <dl className="datos datos--grid">
            <dt>Fecha</dt><dd>{formatoFecha(b.fecha)}</dd>
            <dt>Cliente</dt><dd>{b.cliente}{b.correoCliente && ` (${b.correoCliente})`}</dd>
            <dt>Unidades</dt><dd>{b.cantidad}</dd>
            <dt>Subtotal</dt><dd>{formatoCLP(b.subtotal)}</dd>
            <dt>Descuento</dt><dd>{b.descuento > 0 ? `−${formatoCLP(b.descuento)} (5% cliente verificado)` : 'Sin descuento'}</dd>
            <dt>Total</dt><dd><strong>{formatoCLP(b.total)}</strong></dd>
          </dl>

          <table className="tabla" aria-label="Detalle de la orden">
            <thead><tr><th>Producto</th><th>Cantidad</th><th>Valor unitario</th><th>Subtotal</th></tr></thead>
            <tbody>
              {b.detalles.map((d) => (
                <tr key={d.idDetalle}>
                  <td>{d.descripcion}</td>
                  <td>{d.cantidad}</td>
                  <td>{formatoCLP(d.valorUnitario)}</td>
                  <td>{formatoCLP(d.subtotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {!soloLectura && (
            <div className="acciones-orden">
              <label className="campo campo--inline">
                <span>Estado</span>
                <select aria-label="Estado de la orden" value={estado} onChange={(e) => setEstado(e.target.value)} disabled={b.estado === 'ANULADA'}>
                  {ESTADOS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
              <button type="button" className="btn btn--negro" onClick={guardarEstado} disabled={b.estado === 'ANULADA' || estado === b.estado}>
                Guardar estado
              </button>
              <BotonConfirmar texto="Eliminar orden" onConfirmar={eliminar} />
            </div>
          )}
        </>
      )}
    </>
  );
}
