import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { INICIO_POR_ROL, useAuth } from '../context/AuthContext';
import { mensajeError } from '../api/axios';
import { validarLogin, validarRegistro } from '../utils/precios';

const VACIO = { nombre: '', correo: '', password: '', confirmar: '' };

export default function AuthModal({ modo = 'login', onModo, onCerrar }) {
  const { login, registrar } = useAuth();
  const [form, setForm] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState('');
  const [enviando, setEnviando] = useState(false);
  const esRegistro = modo === 'registro';
  const navigate = useNavigate();
  const location = useLocation();

  const cambiar = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const cambiarModo = (m) => {
    setErrores({});
    setErrorServidor('');
    onModo(m);
  };

  const enviar = async (e) => {
    e.preventDefault();
    setErrorServidor('');
    const errs = esRegistro ? validarRegistro(form) : validarLogin(form);
    setErrores(errs);
    if (Object.keys(errs).length) return;

    setEnviando(true);
    try {
      const u = esRegistro
        ? await registrar({ nombre: form.nombre.trim(), correo: form.correo.trim(), password: form.password })
        : await login(form.correo.trim(), form.password);
      onCerrar();
      // ADMIN y VENDEDOR van a su panel; el cliente vuelve a donde estaba
      const destino = location.state?.desde || (u.rol !== 'CLIENTE' ? INICIO_POR_ROL[u.rol] : null);
      if (destino) navigate(destino, { replace: true });
    } catch (err) {
      setErrorServidor(
        mensajeError(err, esRegistro ? 'No se pudo crear la cuenta' : 'Correo o contraseña incorrectos')
      );
    } finally {
      setEnviando(false);
    }
  };

  const campo = (name, label, type = 'text', autoComplete) => (
    <label className="campo">
      <span>{label}</span>
      <input
        name={name}
        type={type}
        value={form[name]}
        onChange={cambiar}
        autoComplete={autoComplete}
        aria-invalid={Boolean(errores[name])}
      />
      {errores[name] && <small className="campo__error">{errores[name]}</small>}
    </label>
  );

  return (
    <div className="overlay overlay--centro" onClick={onCerrar}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={esRegistro ? 'Crear cuenta' : 'Ingresar'}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="cerrar" aria-label="Cerrar" onClick={onCerrar}>
          ×
        </button>

        <div className="tabs" role="tablist">
          <button type="button" role="tab" aria-selected={!esRegistro} className={!esRegistro ? 'is-activo' : ''} onClick={() => cambiarModo('login')}>
            Ingresar
          </button>
          <button type="button" role="tab" aria-selected={esRegistro} className={esRegistro ? 'is-activo' : ''} onClick={() => cambiarModo('registro')}>
            Crear cuenta
          </button>
        </div>

        <p className="modal__intro">
          {esRegistro
            ? 'Crea tu cuenta y obtén 5% de descuento en todas tus compras.'
            : 'Ingresa con tu correo y contraseña para activar tu 5% de descuento.'}
        </p>

        <form onSubmit={enviar} noValidate>
          {esRegistro && campo('nombre', 'Nombre', 'text', 'name')}
          {campo('correo', 'Correo electrónico', 'email', 'email')}
          {campo('password', 'Contraseña', 'password', esRegistro ? 'new-password' : 'current-password')}
          {esRegistro && campo('confirmar', 'Confirmar contraseña', 'password', 'new-password')}

          {errorServidor && (
            <p className="error" role="alert">
              {errorServidor}
            </p>
          )}

          <button type="submit" className="btn btn--negro btn--full" disabled={enviando}>
            {enviando ? 'Enviando…' : esRegistro ? 'Crear cuenta' : 'Ingresar'}
          </button>
        </form>
      </div>
    </div>
  );
}
