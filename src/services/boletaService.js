import api from '../api/axios';

/**
 * Envía el carrito. El servidor recalcula el total con sus precios, descuenta stock
 * y aplica el 5% si el JWT es válido. Devuelve la boleta con su detalle.
 */
export async function comprar(items) {
  const payload = { items: items.map((i) => ({ idProducto: i.id, cantidad: i.cantidad })) };
  const { data } = await api.post('/boletas', payload);
  return data;
}

export const mias = () => api.get('/boletas/mias').then((r) => r.data);
export const listar = () => api.get('/boletas').then((r) => r.data);
export const obtener = (id) => api.get(`/boletas/${id}`).then((r) => r.data);
export const cambiarEstado = (id, estado) => api.put(`/boletas/${id}/estado`, { estado }).then((r) => r.data);
export const eliminar = (id) => api.delete(`/boletas/${id}`);
