/** 5% de descuento para clientes verificados con JWT. */
export const DESCUENTO_VERIFICADO = 0.05;

export const formatoCLP = (valor) =>
  new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(valor);

/** Precio unitario que ve el cliente según si está verificado. */
export function precioFinal(precio, verificado) {
  return verificado ? Math.round(precio * (1 - DESCUENTO_VERIFICADO)) : precio;
}

/**
 * Totales del carrito, con la misma regla que el backend: el 5% se aplica a cada
 * precio unitario (redondeado a peso) y el total es la suma de las líneas.
 */
export function calcularTotales(items, verificado) {
  const subtotal = items.reduce((acc, i) => acc + i.precio * i.cantidad, 0);
  const total = items.reduce((acc, i) => acc + precioFinal(i.precio, verificado) * i.cantidad, 0);
  const unidades = items.reduce((acc, i) => acc + i.cantidad, 0);
  return { subtotal, descuento: subtotal - total, total, unidades };
}

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,64}$/;

/** Validación del formulario de registro (la misma regla que el backend). */
export function validarRegistro({ nombre, correo, password, confirmar }) {
  const errores = {};
  if (!nombre || nombre.trim().length < 2) errores.nombre = 'Ingresa tu nombre (mínimo 2 letras)';
  if (!EMAIL_REGEX.test(correo || '')) errores.correo = 'Ingresa un correo válido';
  if (!PASSWORD_REGEX.test(password || ''))
    errores.password = 'Mínimo 8 caracteres, con al menos una letra y un número';
  if (password !== confirmar) errores.confirmar = 'Las contraseñas no coinciden';
  return errores;
}

export function validarLogin({ correo, password }) {
  const errores = {};
  if (!EMAIL_REGEX.test(correo || '')) errores.correo = 'Ingresa un correo válido';
  if (!password) errores.password = 'Ingresa tu contraseña';
  return errores;
}

export const formatoFecha = (iso) =>
  iso ? new Date(iso).toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' }) : '';
