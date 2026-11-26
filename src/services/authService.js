import api from '../api/axios';

/** POST /auth/login → { accessToken, refreshToken, usuario: { id, nombre, correo, rol } } */
export async function login(correo, password) {
  const { data } = await api.post('/auth/login', { correo, password });
  return data;
}

/** POST /auth/registro (siempre crea rol CLIENTE) */
export async function registrar({ nombre, correo, password }) {
  const { data } = await api.post('/auth/registro', { nombre, correo, password });
  return data;
}

/** GET /auth/perfil: verifica el JWT guardado contra el microservicio. */
export async function perfil() {
  const { data } = await api.get('/auth/perfil');
  return data;
}
