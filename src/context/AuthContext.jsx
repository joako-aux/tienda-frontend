import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ACCESS_KEY, SESION_EXPIRADA, borrarTokens, guardarTokens } from '../api/axios';
import * as authService from '../services/authService';

const AuthContext = createContext(null);

/** Página inicial según el rol después de iniciar sesión. */
export const INICIO_POR_ROL = { ADMIN: '/admin', VENDEDOR: '/vendedor', CLIENTE: '/' };

/**
 * Gestión de sesión:
 * - Los tokens se guardan en localStorage, así la sesión sobrevive a recargas.
 * - Al cargar la página se valida el token con GET /auth/perfil (si expiró, Axios lo renueva
 *   con el refresh token; si no se puede, se cierra la sesión).
 * - El rol nunca se toma del localStorage: siempre viene del servidor.
 */
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(() => Boolean(localStorage.getItem(ACCESS_KEY)));

  const logout = useCallback(() => {
    borrarTokens();
    setUsuario(null);
  }, []);

  useEffect(() => {
    if (!localStorage.getItem(ACCESS_KEY)) return;
    authService
      .perfil()
      .then(setUsuario)
      .catch(logout)
      .finally(() => setCargando(false));
  }, [logout]);

  // Si Axios no pudo renovar el token, cerramos la sesión en toda la app
  useEffect(() => {
    window.addEventListener(SESION_EXPIRADA, logout);
    return () => window.removeEventListener(SESION_EXPIRADA, logout);
  }, [logout]);

  const iniciar = useCallback((data) => {
    guardarTokens(data);
    setUsuario(data.usuario);
    return data.usuario;
  }, []);

  const login = useCallback(async (correo, password) => iniciar(await authService.login(correo, password)), [iniciar]);
  const registrar = useCallback(async (datos) => iniciar(await authService.registrar(datos)), [iniciar]);

  /** true si el usuario tiene alguno de los roles indicados. */
  const tieneRol = useCallback((...roles) => Boolean(usuario && roles.includes(usuario.rol)), [usuario]);

  const valor = useMemo(
    () => ({
      usuario,
      verificado: Boolean(usuario), // JWT validado por el servidor → 5% de descuento
      cargando,
      login,
      registrar,
      logout,
      tieneRol,
    }),
    [usuario, cargando, login, registrar, logout, tieneRol]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
