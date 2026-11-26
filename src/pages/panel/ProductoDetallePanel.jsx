import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { obtener } from '../../services/productoService';
import { mensajeError } from '../../api/axios';
import { formatoCLP } from '../../utils/precios';

export default function ProductoDetallePanel({ base }) {
  const { id } = useParams();
  const [p, setP] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    obtener(id).then(setP).catch((e) => setError(mensajeError(e, 'Producto no encontrado')));
  }, [id]);

  return (
    <>
      <Link className="volver" to={`${base}/productos`}>← Volver a productos</Link>
      {error && <p className="error" role="alert">{error}</p>}
      {p && (
        <div className="detalle">
          <img className="detalle__img" src={p.imagen} alt={p.nombre} />
          <div>
            <p className="detalle__cat">{p.categoria?.nombre}</p>
            <h1 className="detalle__nombre">{p.nombre}</h1>
            <p>{p.descripcion}</p>
            <dl className="datos">
              <dt>ID</dt><dd>{p.id}</dd>
              <dt>Precio</dt><dd>{formatoCLP(p.precio)}</dd>
              <dt>Stock</dt><dd data-testid="detalle-stock">{p.stock} unidades</dd>
            </dl>
          </div>
        </div>
      )}
    </>
  );
}
