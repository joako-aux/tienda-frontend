import axios from 'axios';

/** Claves donde se guarda la sesión en localStorage (sobrevive a recargas). */
export const ACCESS_KEY = 'tienda_access';
export const REFRESH_KEY = 'tienda_refresh';
export const SESION_EXPIRADA = 'tienda:sesion-expirada';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

/** Instancia de Axios apuntando al microservicio (local o AWS). */
const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

export function guardarTokens({ accessToken, refreshToken }) {
  localStorage.setItem(ACCESS_KEY, accessToken);
  localStorage.setItem(REFRESH_KEY, refreshToken);
}

export function borrarTokens() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

// 1) Agrega el access token a cada petición
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(ACCESS_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// 2) Si el access token expiró (401), pide uno nuevo con el refresh token y reintenta UNA vez.
//    Si varias peticiones fallan a la vez, todas esperan la misma renovación.
let renovando = null;

async function renovarTokens(config) {
  const refreshToken = localStorage.getItem(REFRESH_KEY);
  if (!refreshToken) throw new Error('sin refresh token');
  // Se usa axios "crudo" para que esta llamada no pase por los interceptores
  const { data } = await axios.post(`${config.baseURL}/auth/refresh`, { refreshToken }, {
    adapter: config.adapter,
    headers: { 'Content-Type': 'application/json' },
  });
  guardarTokens(data);
  return data;
}

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const esAuth = original?.url?.includes('/auth/login') || original?.url?.includes('/auth/refresh');
    if (error.response?.status !== 401 || !original || original._reintento || esAuth) {
      return Promise.reject(error);
    }
    original._reintento = true;
    try {
      renovando = renovando || renovarTokens(original);
      const { accessToken } = await renovando;
      original.headers.Authorization = `Bearer ${accessToken}`;
      return api(original);
    } catch {
      borrarTokens();
      window.dispatchEvent(new Event(SESION_EXPIRADA));
      return Promise.reject(error);
    } finally {
      renovando = null;
    }
  }
);

/** Extrae un mensaje legible de un error de Axios. */
export function mensajeError(error, porDefecto = 'Ocurrió un error, intenta de nuevo') {
  if (error?.response?.data?.mensaje) return error.response.data.mensaje;
  if (error?.code === 'ERR_NETWORK') return 'No se pudo conectar con el servidor';
  return porDefecto;
}

export default api;
