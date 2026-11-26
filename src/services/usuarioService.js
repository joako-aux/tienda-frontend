import api from '../api/axios';

export const listar = () => api.get('/usuarios').then((r) => r.data);
export const crear = (u) => api.post('/usuarios', u).then((r) => r.data);
export const actualizar = (id, u) => api.put(`/usuarios/${id}`, u).then((r) => r.data);
export const eliminar = (id) => api.delete(`/usuarios/${id}`);
