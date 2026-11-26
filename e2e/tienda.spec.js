import { expect, test } from '@playwright/test';
import { iniciarSesion, mockApi } from './mockApi.js';

const sinEspacios = async (locator) => (await locator.textContent()).replace(/\s/g, '');
const botonCarrito = (page) => page.getByRole('button', { name: /^Carrito \(/ });

test.describe('Tienda (rol CLIENTE / invitado)', () => {
  test('muestra los 8 productos y filtra por categoría y búsqueda', async ({ page }) => {
    await mockApi(page);
    await page.goto('/');
    await expect(page.getByTestId('producto')).toHaveCount(8);
    await page.getByRole('navigation', { name: 'Categorías' }).getByRole('button', { name: 'Mujer' }).click();
    await expect(page.getByTestId('producto')).toHaveCount(3);
    await page.getByRole('navigation', { name: 'Categorías' }).getByRole('button', { name: 'Todo' }).click();
    await page.getByLabel('Buscar productos').fill('jeans');
    await expect(page.getByTestId('producto')).toHaveCount(1);
  });

  test('invitado: compra sin descuento y se guarda la boleta', async ({ page }) => {
    const db = await mockApi(page);
    await page.goto('/');
    const polera = page.getByTestId('producto').filter({ hasText: 'Polera Básica Algodón' });
    await polera.getByRole('button', { name: /agregar al carrito/i }).click();
    await polera.locator('button.btn--full').click(); // el botón dice "✓ Agregado" por 1 s
    await expect(page.getByTestId('contador-carrito')).toHaveText('2');

    await botonCarrito(page).click();
    const carrito = page.getByRole('dialog', { name: 'Carrito de compras' });
    expect(await sinEspacios(carrito.getByTestId('total'))).toBe('$19.980');
    await carrito.getByRole('button', { name: 'Comprar' }).click();
    await expect(carrito.getByTestId('id-compra')).toHaveText('1');
    expect(db.boletas[0]).toMatchObject({ descripcion: 'Polera Básica Algodón x2', total: 19980, cantidad: 2, cliente: 'Invitado' });
  });

  test('cliente con JWT: 5% menos, compra guardada y visible en "Mis compras"', async ({ page }) => {
    const db = await mockApi(page);
    await page.goto('/');
    await iniciarSesion(page, 'ana@mail.cl', 'Clave1234');
    await expect(page.getByText(/cliente verificado/i)).toBeVisible();

    const jeans = page.getByTestId('producto').filter({ hasText: 'Jeans Slim Fit' });
    await expect(jeans.locator('.precio--tachado')).toBeVisible();
    await jeans.getByRole('button', { name: /agregar al carrito/i }).click();
    await botonCarrito(page).click();
    const carrito = page.getByRole('dialog', { name: 'Carrito de compras' });
    expect(await sinEspacios(carrito.getByTestId('total'))).toBe('$23.741'); // 24.990 × 0,95
    await carrito.getByRole('button', { name: 'Comprar' }).click();
    await expect(carrito.getByText(/gracias por tu compra/i)).toBeVisible();
    expect(db.boletas[0]).toMatchObject({ total: 23741, descuentoAplicado: true, correoCliente: 'ana@mail.cl' });

    await carrito.getByRole('button', { name: 'Seguir comprando' }).click();
    await page.getByRole('link', { name: 'Mis compras' }).click();
    await expect(page.getByTestId('mi-boleta')).toHaveCount(1);
    await expect(page.getByTestId('mi-boleta')).toContainText('Jeans Slim Fit x1');
  });

  test('crear cliente nuevo y bloquear clientes repetidos (correo y contraseña)', async ({ page }) => {
    const db = await mockApi(page);
    await page.goto('/');
    await page.getByRole('banner').getByRole('button', { name: 'Crear cuenta' }).click();
    const modal = page.getByRole('dialog', { name: 'Crear cuenta' });
    const enviar = () => modal.locator('form button[type=submit]').click();

    await modal.getByLabel('Nombre').fill('Luis Soto');
    await modal.getByLabel('Correo electrónico').fill('ana@mail.cl');
    await modal.getByLabel('Contraseña', { exact: true }).fill('NuevaClave9');
    await modal.getByLabel('Confirmar contraseña').fill('NuevaClave9');
    await enviar();
    await expect(modal.getByRole('alert')).toHaveText('Ya existe un usuario con ese correo');

    await modal.getByLabel('Correo electrónico').fill('luis@mail.cl');
    await modal.getByLabel('Contraseña', { exact: true }).fill('Clave1234');
    await modal.getByLabel('Confirmar contraseña').fill('Clave1234');
    await enviar();
    await expect(modal.getByRole('alert')).toContainText('contraseña ya está en uso');

    await modal.getByLabel('Contraseña', { exact: true }).fill('LuisClave1');
    await modal.getByLabel('Confirmar contraseña').fill('LuisClave1');
    await enviar();
    await expect(page.getByText('Hola,')).toContainText('Luis');
    expect(db.usuarios.at(-1)).toMatchObject({ correo: 'luis@mail.cl', rol: 'CLIENTE' });
  });

  test('contraseña incorrecta muestra error', async ({ page }) => {
    await mockApi(page);
    await page.goto('/');
    await page.getByRole('banner').getByRole('button', { name: 'Ingresar' }).click();
    const modal = page.getByRole('dialog', { name: 'Ingresar' });
    await modal.getByLabel('Correo electrónico').fill('ana@mail.cl');
    await modal.getByLabel('Contraseña').fill('equivocada1');
    await modal.locator('form button[type=submit]').click();
    await expect(modal.getByRole('alert')).toHaveText('Correo o contraseña incorrectos');
  });
});

test.describe('Sesión', () => {
  test('la sesión se mantiene al recargar la página', async ({ page }) => {
    await mockApi(page);
    await page.goto('/');
    await iniciarSesion(page, 'ana@mail.cl', 'Clave1234');
    await expect(page.getByText('Hola,')).toContainText('Ana');
    await page.reload();
    await expect(page.getByText('Hola,')).toContainText('Ana');
    await expect(page.getByText(/cliente verificado/i)).toBeVisible();
  });

  test('si el access token expiró se renueva solo con el refresh token', async ({ page }) => {
    const db = await mockApi(page, { accessExpirado: true });
    await page.goto('/');
    await iniciarSesion(page, 'ana@mail.cl', 'Clave1234');
    await page.reload(); // GET /auth/perfil → 401 → POST /auth/refresh → reintento OK
    await expect(page.getByText('Hola,')).toContainText('Ana');
    expect(db.refrescos).toBeGreaterThan(0);
  });

  test('cerrar sesión borra los tokens', async ({ page }) => {
    await mockApi(page);
    await page.goto('/');
    await iniciarSesion(page, 'ana@mail.cl', 'Clave1234');
    await page.getByRole('button', { name: 'Salir' }).click();
    await page.reload();
    await expect(page.getByRole('banner').getByRole('button', { name: 'Ingresar' })).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem('tienda_access'))).toBeNull();
  });
});
