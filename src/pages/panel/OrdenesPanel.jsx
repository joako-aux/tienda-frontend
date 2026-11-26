import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listar } from '../../services/boletaService';
import { mensajeError } from '../../api/axios';
import { formatoCLP, formatoFecha } from '../../utils/precios';

/** Lista de órdenes (boletas). Visible para ADMIN y VENDEDOR. */
export default function OrdenesPanel({ base }) {
  const [lista, setLista] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    listar().then(setLista).catch((e) => setError(mensajeError(e, 'No se pudieron cargar las órdenes')));
  }, []);

  return (
    <>
      <div className="panel__cabecera"><h1>Órdenes</h1></div>
      {error && <p className="error" role="alert">{error}</p>}
      {lista?.length === 0 && <p className="vacio">Aún no hay órdenes.</p>}
      {lista?.length > 0 && (
        <table className="tabla" aria-label="Tabla de órdenes">
          <thead>
            <tr><th>N°</th><th>Fecha</th><th>Cliente</th><th>Descripción</th><th>Cant.</th><th>Total</th><th>Estado</th><th /></tr>
          </thead>
          <tbody>
            {lista.map((b) => (
              <tr key={b.idBoleta} data-testid="fila-orden">
                <td>{b.idBoleta}</td>
                <td>{formatoFecha(b.fecha)}</td>
                <td>{b.cliente}</td>
                <td className="tabla__desc">{b.descripcion}</td>
                <td>{b.cantidad}</td>
                <td>{formatoCLP(b.total)}</td>
                <td><span className={`estado estado--${b.estado.toLowerCase()}`}>{b.estado}</span></td>
                <td><Link className="btn-mini" to={`${base}/ordenes/${b.idBoleta}`}>Ver detalle</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
