import { useCallback, useEffect, useState } from 'react';
import * as usuarios from '../../services/usuarioService';
import { mensajeError } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { EMAIL_REGEX, PASSWORD_REGEX } from '../../utils/precios';
import BotonConfirmar from '../../components/BotonConfirmar';

const VACIO = { id: null, nombre: '', correo: '', password: '', rol: 'CLIENTE' };

/** CRUD de usuarios y asignación de roles (solo ADMIN). */
export default function UsuariosPanel() {
  const { usuario: yo } = useAuth();
  const [lista, setLista] = useState([]);
  const [form, setForm] = useState(VACIO);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  const cargar = useCallback(() => {
    usuarios.listar().then(setLista).catch((e) => setError(mensajeError(e)));
  }, []);
  useEffect(cargar, [cargar]);

  const cambiar = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const guardar = async (e) => {
    e.preventDefault();
    setError('');
    setOk('');
    if (form.nombre.trim().length < 2) return setError('Ingresa un nombre');
    if (!EMAIL_REGEX.test(form.correo)) return setError('Ingresa un correo válido');
    if ((!form.id || form.password) && !PASSWORD_REGEX.test(form.password))
      return setError('Contraseña: mínimo 8 caracteres, con letras y números');
    const datos = { nombre: form.nombre.trim(), correo: form.correo.trim(), password: form.password, rol: form.rol };
    try {
      if (form.id) await usuarios.actualizar(form.id, datos);
      else await usuarios.crear(datos);
      setOk(form.id ? 'Usuario actualizado' : 'Usuario creado');
      setForm(VACIO);
      cargar();
    } catch (err) {
      setError(mensajeError(err));
    }
    return undefined;
  };

  const eliminar = async (u) => {
    setError('');
    setOk('');
    try {
      await usuarios.eliminar(u.id);
      setOk('Usuario eliminado');
      cargar();
    } catch (err) {
      setError(mensajeError(err));
    }
  };

  return (
    <>
      <div className="panel__cabecera"><h1>Usuarios</h1></div>
      <form className="form-linea" onSubmit={guardar} noValidate>
        <input name="nombre" aria-label="Nombre" placeholder="Nombre" value={form.nombre} onChange={cambiar} />
        <input name="correo" aria-label="Correo" placeholder="Correo" value={form.correo} onChange={cambiar} />
        <input
          name="password"
          type="password"
          aria-label="Contraseña"
          placeholder={form.id ? 'Nueva contraseña (opcional)' : 'Contraseña'}
          value={form.password}
          onChange={cambiar}
        />
        <select name="rol" aria-label="Rol" value={form.rol} onChange={cambiar}>
          <option value="CLIENTE">Cliente</option>
          <option value="VENDEDOR">Vendedor</option>
          <option value="ADMIN">Administrador</option>
        </select>
        <button type="submit" className="btn btn--negro">{form.id ? 'Guardar cambios' : '+ Crear usuario'}</button>
        {form.id && <button type="button" className="btn-mini" onClick={() => setForm(VACIO)}>Cancelar</button>}
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      {ok && <p className="ok" role="status">{ok}</p>}
      <table className="tabla" aria-label="Tabla de usuarios">
        <thead><tr><th>ID</th><th>Nombre</th><th>Correo</th><th>Rol</th><th>Acciones</th></tr></thead>
        <tbody>
          {lista.map((u) => (
            <tr key={u.id} data-testid="fila-usuario">
              <td>{u.id}</td>
              <td>{u.nombre}</td>
              <td>{u.correo}</td>
              <td><span className={`rol rol--${u.rol.toLowerCase()}`}>{u.rol}</span></td>
              <td className="tabla__acciones">
                <button type="button" className="btn-mini" onClick={() => setForm({ ...u, password: '' })}>Editar</button>
                {u.correo !== yo?.correo && <BotonConfirmar etiqueta={`Eliminar ${u.correo}`} onConfirmar={() => eliminar(u)} />}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
