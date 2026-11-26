import { PRODUCTOS_LOCALES } from '../src/data/productos.js';

/**
 * Simula el microservicio Spring Boot (/api/v1) con page.route, con las mismas
 * reglas de roles que SecurityConfig, para que las pruebas E2E no dependan del backend.
 * Devuelve el estado en memoria para poder verificarlo en las pruebas.
 */
export async function mockApi(page, { accessExpirado = false } = {}) {
  const db = {
    usuarios: [
      { id: 1, nombre: 'Administrador', correo: 'admin@modava.cl', password: 'Admin1234', rol: 'ADMIN' },
      { id: 2, nombre: 'Vendedor Tienda', correo: 'vendedor@modava.cl', password: 'Vende1234', rol: 'VENDEDOR' },
      { id: 3, nombre: 'Ana Pérez', correo: 'ana@mail.cl', password: 'Clave1234', rol: 'CLIENTE' },
    ],
    categorias: [
      { id: 1, nombre: 'Mujer', descripcion: 'Ropa de mujer' },
      { id: 2, nombre: 'Hombre', descripcion: 'Ropa de hombre' },
      { id: 3, nombre: 'Kids', descripcion: 'Ropa para niñas y niños' },
      { id: 4, nombre: 'Accesorios', descripcion: 'Carteras, bolsos y más' },
    ],
    productos: structuredClone(PRODUCTOS_LOCALES),
    boletas: [],
    refrescos: 0,
  };
  let seq = 100;
  let versionToken = 0;

  const publico = (u) => ({ id: u.id, nombre: u.nombre, correo: u.correo, rol: u.rol });
  const tokens = (u) => {
    versionToken += 1;
    return {
      accessToken: `access-${u.id}-${versionToken}`,
      refreshToken: `refresh-${u.id}-${versionToken}`,
      tipo: 'Bearer',
      expiraEnSegundos: 900,
      usuario: publico(u),
    };
  };
  const json = (route, status, body) =>
    route.fulfill({ status, contentType: 'application/json', body: body === undefined ? '' : JSON.stringify(body) });

  await page.route((url) => url.pathname.startsWith('/api/v1/'), async (route) => {
    const req = route.request();
    const ruta = new URL(req.url()).pathname.replace(/^\/api\/v1/, '');
    const m = req.method();
    if (m === 'OPTIONS') return route.fulfill({ status: 204 });
    const body = () => req.postDataJSON();

    // ---- autenticación del header (como JwtAuthFilter) ----
    let yo = null;
    const auth = req.headers()['authorization'];
    if (auth) {
      const match = /^Bearer access-(\d+)-(\d+)$/.exec(auth);
      // con accessExpirado, los tokens emitidos por login quedan "vencidos" (versión impar)
      const vencido = match && accessExpirado && Number(match[2]) === 1;
      yo = match && !vencido ? db.usuarios.find((u) => u.id === Number(match[1])) : null;
      if (!yo) return json(route, 401, { mensaje: 'Token inválido o expirado' });
    }
    const requiere = (...roles) => {
      if (!yo) return json(route, 401, { mensaje: 'Debes iniciar sesión' });
      if (roles.length && !roles.includes(yo.rol)) return json(route, 403, { mensaje: 'No tienes permisos para esta acción' });
      return null;
    };

    // ---- /auth ----
    if (ruta === '/auth/login' && m === 'POST') {
      const { correo, password } = body();
      const u = db.usuarios.find((x) => x.correo === correo && x.password === password);
      return u ? json(route, 200, tokens(u)) : json(route, 401, { mensaje: 'Correo o contraseña incorrectos' });
    }
    if (ruta === '/auth/registro' && m === 'POST') {
      const { nombre, correo, password } = body();
      if (db.usuarios.some((x) => x.correo.toLowerCase() === correo.toLowerCase()))
        return json(route, 409, { mensaje: 'Ya existe un usuario con ese correo' });
      if (db.usuarios.some((x) => x.password === password))
        return json(route, 409, { mensaje: 'Esa contraseña ya está en uso, elige otra' });
      const u = { id: ++seq, nombre, correo, password, rol: 'CLIENTE' };
      db.usuarios.push(u);
      return json(route, 201, tokens(u));
    }
    if (ruta === '/auth/refresh' && m === 'POST') {
      const match = /^refresh-(\d+)-\d+$/.exec(body().refreshToken || '');
      const u = match && db.usuarios.find((x) => x.id === Number(match[1]));
      db.refrescos += 1;
      return u ? json(route, 200, tokens(u)) : json(route, 401, { mensaje: 'Sesión expirada' });
    }
    if (ruta === '/auth/perfil' && m === 'GET') return requiere() || json(route, 200, publico(yo));

    // ---- /categorias ----
    if (ruta === '/categorias' && m === 'GET') return json(route, 200, db.categorias);

    // ---- /productos ----
    const prodId = /^\/productos\/(\d+)$/.exec(ruta);
    if (ruta === '/productos' && m === 'GET') return json(route, 200, db.productos);
    if (prodId && m === 'GET') {
      const p = db.productos.find((x) => x.id === Number(prodId[1]));
      return p ? json(route, 200, p) : json(route, 404, { mensaje: 'Producto no encontrado' });
    }
    if (ruta === '/productos' && m === 'POST') {
      const err = requiere('ADMIN');
      if (err) return err;
      const d = body();
      const p = { ...d, id: ++seq, categoria: db.categorias.find((c) => c.id === d.idCategoria) };
      delete p.idCategoria;
      db.productos.push(p);
      return json(route, 201, p);
    }
    if (prodId && m === 'PUT') {
      const err = requiere('ADMIN');
      if (err) return err;
      const d = body();
      const i = db.productos.findIndex((x) => x.id === Number(prodId[1]));
      const p = { ...db.productos[i], ...d, categoria: db.categorias.find((c) => c.id === d.idCategoria) };
      delete p.idCategoria;
      db.productos[i] = p;
      return json(route, 200, p);
    }
    if (prodId && m === 'DELETE') {
      const err = requiere('ADMIN');
      if (err) return err;
      db.productos = db.productos.filter((x) => x.id !== Number(prodId[1]));
      return json(route, 204);
    }

    // ---- /boletas ----
    const bolId = /^\/boletas\/(\d+)(\/estado)?$/.exec(ruta);
    if (ruta === '/boletas' && m === 'POST') {
      const verificado = Boolean(yo);
      let subtotal = 0;
      let cantidad = 0;
      const detalles = body().items.map((it, i) => {
        const p = db.productos.find((x) => x.id === it.idProducto);
        p.stock -= it.cantidad;
        subtotal += p.precio * it.cantidad;
        cantidad += it.cantidad;
        const unit = verificado ? Math.round(p.precio * 0.95) : p.precio;
        return { idDetalle: i + 1, idProducto: p.id, descripcion: p.nombre, cantidad: it.cantidad, valorUnitario: unit, subtotal: unit * it.cantidad };
      });
      const total = detalles.reduce((acc, d) => acc + d.subtotal, 0);
      const b = {
        idBoleta: db.boletas.length + 1,
        fecha: new Date().toISOString(),
        cliente: yo ? yo.nombre : 'Invitado',
        correoCliente: yo?.correo ?? null,
        descripcion: detalles.map((d) => `${d.descripcion} x${d.cantidad}`).join(', '),
        cantidad,
        subtotal,
        descuento: subtotal - total,
        total,
        descuentoAplicado: verificado,
        estado: 'PAGADA',
        detalles,
      };
      db.boletas.push(b);
      return json(route, 201, b);
    }
    if (ruta === '/boletas/mias' && m === 'GET')
      return requiere() || json(route, 200, db.boletas.filter((b) => b.correoCliente === yo.correo));
    if (ruta === '/boletas' && m === 'GET') return requiere('ADMIN', 'VENDEDOR') || json(route, 200, [...db.boletas].reverse());
    if (bolId && m === 'GET' && !bolId[2]) {
      const err = requiere('ADMIN', 'VENDEDOR');
      if (err) return err;
      const b = db.boletas.find((x) => x.idBoleta === Number(bolId[1]));
      return b ? json(route, 200, b) : json(route, 404, { mensaje: 'Boleta no encontrado' });
    }
    if (bolId && bolId[2] && m === 'PUT') {
      const err = requiere('ADMIN');
      if (err) return err;
      const b = db.boletas.find((x) => x.idBoleta === Number(bolId[1]));
      b.estado = body().estado;
      return json(route, 200, b);
    }

    // ---- /usuarios ----
    if (ruta === '/usuarios' && m === 'GET') return requiere('ADMIN') || json(route, 200, db.usuarios.map(publico));
    if (ruta === '/usuarios' && m === 'POST') {
      const err = requiere('ADMIN');
      if (err) return err;
      const d = body();
      if (db.usuarios.some((x) => x.correo === d.correo)) return json(route, 409, { mensaje: 'Ya existe un usuario con ese correo' });
      const u = { ...d, id: ++seq };
      db.usuarios.push(u);
      return json(route, 201, publico(u));
    }

    return json(route, 404, { mensaje: `No simulado: ${m} ${ruta}` });
  });

  return db;
}

/** Inicia sesión desde la interfaz. */
export async function iniciarSesion(page, correo, password) {
  await page.getByRole('banner').getByRole('button', { name: 'Ingresar' }).click();
  const modal = page.getByRole('dialog', { name: 'Ingresar' });
  await modal.getByLabel('Correo electrónico').fill(correo);
  await modal.getByLabel('Contraseña').fill(password);
  await modal.locator('form button[type=submit]').click();
  await modal.waitFor({ state: 'detached' });
}
