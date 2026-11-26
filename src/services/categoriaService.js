import api from '../api/axios';

export const listar = () => api.get('/categorias').then((r) => r.data);
export const crear = (c) => api.post('/categorias', c).then((r) => r.data);
export const actualizar = (id, c) => api.put(`/categorias/${id}`, c).then((r) => r.data);
export const eliminar = (id) => api.delete(`/categorias/${id}`);
