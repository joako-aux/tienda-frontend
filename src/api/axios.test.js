import { describe, expect, it, vi } from 'vitest';
import api, { ACCESS_KEY, REFRESH_KEY, SESION_EXPIRADA, mensajeError } from './axios';

/** Adaptador falso: en vez de ir a la red devuelve la config que Axios habría enviado. */
const capturar = async (config) => ({ data: config, status: 200, statusText: 'OK', headers: {}, config });

const error401 = (config) => {
  const err = new Error('401');
  err.config = config;
  err.response = { status: 401, data: { mensaje: 'Token inválido o expirado' } };
  return Promise.reject(err);
};

describe('cliente Axios', () => {
  it('apunta a la API versionada /api/v1', () => {
    expect(api.defaults.baseURL).toMatch(/\/api\/v1$/);
  });

  it('envía el access token en el header Authorization', async () => {
    localStorage.setItem(ACCESS_KEY, 'abc.def.ghi');
    const { data: config } = await api.get('/auth/perfil', { adapter: capturar });
    expect(config.headers.Authorization).toBe('Bearer abc.def.ghi');
  });

  it('no envía Authorization sin sesión', async () => {
    const { data: config } = await api.get('/productos', { adapter: capturar });
    expect(config.headers.Authorization).toBeUndefined();
  });

  it('si el token expiró (401) lo renueva con el refresh token y reintenta', async () => {
    localStorage.setItem(ACCESS_KEY, 'viejo');
    localStorage.setItem(REFRESH_KEY, 'refresh-ok');
    const llamadas = [];
    const adapter = async (config) => {
      llamadas.push(`${config.method} ${config.url}`);
      if (config.url.endsWith('/auth/refresh')) {
        expect(JSON.parse(config.data)).toEqual({ refreshToken: 'refresh-ok' });
        return { data: { accessToken: 'nuevo', refreshToken: 'refresh-2' }, status: 200, headers: {}, config };
      }
      if (config.headers.Authorization === 'Bearer viejo') return error401(config);
      return { data: { ok: config.headers.Authorization }, status: 200, headers: {}, config };
    };

    const res = await api.get('/boletas/mias', { adapter });
    expect(res.data.ok).toBe('Bearer nuevo');
    expect(localStorage.getItem(ACCESS_KEY)).toBe('nuevo');
    expect(localStorage.getItem(REFRESH_KEY)).toBe('refresh-2');
    expect(llamadas).toEqual(['get /boletas/mias', 'post http://localhost:8080/api/v1/auth/refresh', 'get /boletas/mias']);
  });

  it('si el refresh también falla, borra la sesión y avisa a la app', async () => {
    localStorage.setItem(ACCESS_KEY, 'viejo');
    localStorage.setItem(REFRESH_KEY, 'vencido');
    const escucha = vi.fn();
    window.addEventListener(SESION_EXPIRADA, escucha);
    await expect(api.get('/auth/perfil', { adapter: error401 })).rejects.toBeTruthy();
    expect(localStorage.getItem(ACCESS_KEY)).toBeNull();
    expect(escucha).toHaveBeenCalled();
    window.removeEventListener(SESION_EXPIRADA, escucha);
  });

  it('mensajeError usa el mensaje del backend', () => {
    expect(mensajeError({ response: { data: { mensaje: 'Hola' } } })).toBe('Hola');
    expect(mensajeError({ code: 'ERR_NETWORK' })).toMatch(/conectar/);
    expect(mensajeError({}, 'X')).toBe('X');
  });
});
