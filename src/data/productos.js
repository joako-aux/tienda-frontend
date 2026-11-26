/** Mismos 8 productos que carga el backend (respaldo si no hay conexión). Misma forma que GET /productos. */
export const PRODUCTOS_LOCALES = [
  { id: 1, nombre: 'Polera Básica Algodón', descripcion: 'Polera manga corta de algodón 100%, corte regular.', precio: 9990, stock: 50, categoria: { id: 1, nombre: 'Mujer' }, imagen: '/img/polera.jpg' },
  { id: 2, nombre: 'Jeans Slim Fit', descripcion: 'Jeans azul medio con elasticidad, tiro medio.', precio: 24990, stock: 40, categoria: { id: 2, nombre: 'Hombre' }, imagen: '/img/jeans.jpg' },
  { id: 3, nombre: 'Vestido Midi Floral', descripcion: 'Vestido midi con estampado floral y tirantes ajustables.', precio: 29990, stock: 25, categoria: { id: 1, nombre: 'Mujer' }, imagen: '/img/vestido.jpg' },
  { id: 4, nombre: 'Chaqueta de Mezclilla', descripcion: 'Chaqueta denim clásica con bolsillos al pecho.', precio: 34990, stock: 20, categoria: { id: 2, nombre: 'Hombre' }, imagen: '/img/chaqueta.jpg' },
  { id: 5, nombre: 'Polerón con Capucha', descripcion: 'Polerón de felpa con capucha y bolsillo canguro.', precio: 19990, stock: 35, categoria: { id: 3, nombre: 'Kids' }, imagen: '/img/poleron.jpg' },
  { id: 6, nombre: 'Falda Plisada', descripcion: 'Falda plisada a media pierna con pretina elástica.', precio: 17990, stock: 30, categoria: { id: 1, nombre: 'Mujer' }, imagen: '/img/falda.jpg' },
  { id: 7, nombre: 'Zapatillas Urbanas', descripcion: 'Zapatillas blancas de caña baja, suela de goma.', precio: 39990, stock: 15, categoria: { id: 2, nombre: 'Hombre' }, imagen: '/img/zapatillas.jpg' },
  { id: 8, nombre: 'Cartera Tote', descripcion: 'Cartera amplia de cuero sintético con asas largas.', precio: 22990, stock: 18, categoria: { id: 4, nombre: 'Accesorios' }, imagen: '/img/cartera.jpg' },
];
