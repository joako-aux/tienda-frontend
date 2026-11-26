import { useEffect, useState } from 'react';
import * as productos from '../../services/productoService';
import * as categorias from '../../services/categoriaService';
import { mensajeError } from '../../api/axios';

const IMAGENES = ['polera', 'jeans', 'vestido', 'chaqueta', 'poleron', 'falda', 'zapatillas', 'cartera'].map(
  (n) => `/img/${n}.svg`
);

/** Modal para crear (producto = {}) o editar un producto. Solo ADMIN. */
export default function ProductoForm({ producto, onCerrar, onGuardado }) {
  const esNuevo = !producto.id;
  const [cats, setCats] = useState([]);
  const [form, setForm] = useState({
    nombre: producto.nombre || '',
    descripcion: producto.descripcion || '',
    precio: producto.precio ?? '',
    stock: producto.stock ?? '',
    imagen: producto.imagen || IMAGENES[0],
    idCategoria: producto.categoria?.id || '',
  });
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    categorias.listar().then(setCats).catch(() => setCats([]));
  }, []);

  const cambiar = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const validar = () => {
    const e = {};
    if (!form.nombre.trim()) e.nombre = 'El nombre es obligatorio';
    if (!(Number(form.precio) > 0)) e.precio = 'El precio debe ser mayor a 0';
    if (form.stock === '' || Number(form.stock) < 0 || !Number.isInteger(Number(form.stock))) e.stock = 'Stock entero ≥ 0';
    if (!form.idCategoria) e.idCategoria = 'Elige una categoría';
    return e;
  };

  const enviar = async (ev) => {
    ev.preventDefault();
    setErrorServidor('');
    const e = validar();
    setErrores(e);
    if (Object.keys(e).length) return;
    const datos = {
      ...form,
      nombre: form.nombre.trim(),
      precio: Number(form.precio),
      stock: Number(form.stock),
      idCategoria: Number(form.idCategoria),
    };
    setEnviando(true);
    try {
      const p = esNuevo ? await productos.crear(datos) : await productos.actualizar(producto.id, datos);
      onGuardado(p, esNuevo);
    } catch (err) {
      setErrorServidor(mensajeError(err, 'No se pudo guardar el producto'));
    } finally {
      setEnviando(false);
    }
  };

  const campo = (name, label, props = {}) => (
    <label className="campo">
      <span>{label}</span>
      <input name={name} value={form[name]} onChange={cambiar} aria-invalid={Boolean(errores[name])} {...props} />
      {errores[name] && <small className="campo__error">{errores[name]}</small>}
    </label>
  );

  return (
    <div className="overlay overlay--centro" onClick={onCerrar}>
      <div className="modal modal--ancho" role="dialog" aria-modal="true" aria-label={esNuevo ? 'Nuevo producto' : 'Editar producto'} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="cerrar" aria-label="Cerrar" onClick={onCerrar}>×</button>
        <h2 className="modal__titulo">{esNuevo ? 'Nuevo producto' : `Editar: ${producto.nombre}`}</h2>
        <form onSubmit={enviar} noValidate className="form-grid">
          {campo('nombre', 'Nombre')}
          <label className="campo">
            <span>Categoría</span>
            <select name="idCategoria" value={form.idCategoria} onChange={cambiar} aria-invalid={Boolean(errores.idCategoria)}>
              <option value="">Selecciona…</option>
              {cats.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
            {errores.idCategoria && <small className="campo__error">{errores.idCategoria}</small>}
          </label>
          {campo('precio', 'Precio (CLP)', { type: 'number', min: 1 })}
          {campo('stock', 'Stock', { type: 'number', min: 0 })}
          <label className="campo form-grid__full">
            <span>Descripción</span>
            <textarea name="descripcion" rows="3" value={form.descripcion} onChange={cambiar} />
          </label>
          <label className="campo form-grid__full">
            <span>Imagen</span>
            <div className="selector-img">
              {IMAGENES.map((src) => (
                <button
                  type="button"
                  key={src}
                  className={form.imagen === src ? 'is-activo' : ''}
                  onClick={() => setForm((f) => ({ ...f, imagen: src }))}
                  aria-label={`Imagen ${src}`}
                >
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          </label>
          {errorServidor && <p className="error form-grid__full" role="alert">{errorServidor}</p>}
          <button type="submit" className="btn btn--negro btn--full form-grid__full" disabled={enviando}>
            {enviando ? 'Guardando…' : 'Guardar producto'}
          </button>
        </form>
      </div>
    </div>
  );
}
