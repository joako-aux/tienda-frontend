import api from '../api/axios';
import { PRODUCTOS_LOCALES } from '../data/productos';

/**
 * Catálogo de la tienda. Si el microservicio no responde, usa el catálogo local
 * para que la página no quede vacía.
 */
export async function obtenerCatalogo() {
  try {
    const { data } = await api.get('/productos');
    if (Array.isArray(data)) return { productos: data, desdeServidor: true };
  } catch {
    /* sin conexión: usamos los locales */
  }
  return { productos: PRODUCTOS_LOCALES, desdeServidor: false };
}

export const listar = () => api.get('/productos').then((r) => r.data);
export const obtener = (id) => api.get(`/productos/${id}`).then((r) => r.data);
export const crear = (producto) => api.post('/productos', producto).then((r) => r.data);
export const actualizar = (id, producto) => api.put(`/productos/${id}`, producto).then((r) => r.data);
export const eliminar = (id) => api.delete(`/productos/${id}`);
