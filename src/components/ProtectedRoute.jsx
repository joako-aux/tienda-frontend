import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Protege una ruta por rol.
 * - Mientras se verifica el token guardado, muestra "Verificando sesión…".
 * - Sin sesión → vuelve a la tienda y pide iniciar sesión.
 * - Con sesión pero sin el rol → página de acceso denegado.
 * El backend vuelve a validar el rol en cada endpoint: esto es solo la capa visual.
 */
export default function ProtectedRoute({ roles, children }) {
  const { usuario, cargando } = useAuth();
  const location = useLocation();

  if (cargando) return <p className="vacio">Verificando sesión…</p>;
  if (!usuario) return <Navigate to="/" replace state={{ pedirLogin: true, desde: location.pathname }} />;
  if (roles && !roles.includes(usuario.rol)) return <Navigate to="/acceso-denegado" replace />;
  return children;
}
