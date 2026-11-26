import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as productos from '../../services/productoService';
import { mensajeError } from '../../api/axios';
import { formatoCLP } from '../../utils/precios';
import BotonConfirmar from '../../components/BotonConfirmar';
import ProductoForm from './ProductoForm';

/**
 * Lista de productos del panel.
 * soloLectura (VENDEDOR): solo "Ver detalle". ADMIN: crear, editar y eliminar.
 */
export default function ProductosPanel({ base, soloLectura = false }) {
  const [lista, setLista] = useState(null);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [editando, setEditando] = useState(null); // null | {} (nuevo) | producto

  const cargar = useCallback(() => {
    productos
      .listar()
      .then(setLista)
      .catch((e) => setError(mensajeError(e, 'No se pudieron cargar los productos')));
  }, []);

  useEffect(cargar, [cargar]);

  const eliminar = async (p) => {
    setError('');
    setOk('');
    try {
      await productos.eliminar(p.id);
      setOk(`Producto "${p.nombre}" eliminado`);
      cargar();
    } catch (e) {
      setError(mensajeError(e, 'No se pudo eliminar'));
    }
  };

  const guardado = (p, esNuevo) => {
    setEditando(null);
    setOk(`Producto "${p.nombre}" ${esNuevo ? 'creado' : 'actualizado'}`);
    cargar();
  };

  return (
    <>
      <div className="panel__cabecera">
        <h1>Productos</h1>
        {!soloLectura && (
          <button type="button" className="btn btn--negro" onClick={() => setEditando({})}>
            + Nuevo producto
          </button>
        )}
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      {ok && <p className="ok" role="status">{ok}</p>}
      {!lista && !error && <p className="vacio">Cargando…</p>}

      {lista && (
        <table className="tabla" aria-label="Tabla de productos">
          <thead>
            <tr>
              <th />
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((p) => (
              <tr key={p.id} data-testid="fila-producto">
                <td><img className="tabla__img" src={p.imagen} alt="" /></td>
                <td>{p.nombre}</td>
                <td>{p.categoria?.nombre}</td>
                <td>{formatoCLP(p.precio)}</td>
                <td className={p.stock === 0 ? 'sin-stock' : ''}>{p.stock}</td>
                <td className="tabla__acciones">
                  <Link className="btn-mini" to={`${base}/productos/${p.id}`}>Ver detalle</Link>
                  {!soloLectura && (
                    <>
                      <button type="button" className="btn-mini" onClick={() => setEditando(p)} aria-label={`Editar ${p.nombre}`}>
                        Editar
                      </button>
                      <BotonConfirmar etiqueta={`Eliminar ${p.nombre}`} onConfirmar={() => eliminar(p)} />
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {editando && <ProductoForm producto={editando} onCerrar={() => setEditando(null)} onGuardado={guardado} />}
    </>
  );
}
