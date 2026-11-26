import { useCallback, useEffect, useState } from 'react';
import * as categorias from '../../services/categoriaService';
import { mensajeError } from '../../api/axios';
import BotonConfirmar from '../../components/BotonConfirmar';

const VACIO = { id: null, nombre: '', descripcion: '' };

/** CRUD de categorías (solo ADMIN). */
export default function CategoriasPanel() {
  const [lista, setLista] = useState([]);
  const [form, setForm] = useState(VACIO);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  const cargar = useCallback(() => {
    categorias.listar().then(setLista).catch((e) => setError(mensajeError(e)));
  }, []);
  useEffect(cargar, [cargar]);

  const accion = async (fn, mensaje) => {
    setError('');
    setOk('');
    try {
      await fn();
      setOk(mensaje);
      setForm(VACIO);
      cargar();
    } catch (e) {
      setError(mensajeError(e));
    }
  };

  const guardar = (e) => {
    e.preventDefault();
    if (!form.nombre.trim()) return setError('El nombre es obligatorio');
    const datos = { nombre: form.nombre.trim(), descripcion: form.descripcion };
    return form.id
      ? accion(() => categorias.actualizar(form.id, datos), 'Categoría actualizada')
      : accion(() => categorias.crear(datos), 'Categoría creada');
  };

  return (
    <>
      <div className="panel__cabecera"><h1>Categorías</h1></div>
      <form className="form-linea" onSubmit={guardar}>
        <input aria-label="Nombre de la categoría" placeholder="Nombre" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
        <input aria-label="Descripción de la categoría" placeholder="Descripción" value={form.descripcion || ''} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} />
        <button type="submit" className="btn btn--negro">{form.id ? 'Guardar cambios' : '+ Agregar'}</button>
        {form.id && <button type="button" className="btn-mini" onClick={() => setForm(VACIO)}>Cancelar</button>}
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      {ok && <p className="ok" role="status">{ok}</p>}
      <table className="tabla" aria-label="Tabla de categorías">
        <thead><tr><th>ID</th><th>Nombre</th><th>Descripción</th><th>Acciones</th></tr></thead>
        <tbody>
          {lista.map((c) => (
            <tr key={c.id}>
              <td>{c.id}</td>
              <td>{c.nombre}</td>
              <td>{c.descripcion}</td>
              <td className="tabla__acciones">
                <button type="button" className="btn-mini" onClick={() => setForm(c)}>Editar</button>
                <BotonConfirmar etiqueta={`Eliminar ${c.nombre}`} onConfirmar={() => accion(() => categorias.eliminar(c.id), 'Categoría eliminada')} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
