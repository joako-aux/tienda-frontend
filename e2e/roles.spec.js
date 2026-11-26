import { expect, test } from '@playwright/test';
import { iniciarSesion, mockApi } from './mockApi.js';

const menuPanel = (page) => page.getByRole('navigation', { name: 'Menú del panel' });

test.describe('Restricciones por rol', () => {
  test('sin sesión, /admin redirige a la tienda y pide login', async ({ page }) => {
    await mockApi(page);
    await page.goto('/admin');
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('dialog', { name: 'Ingresar' })).toBeVisible();
  });

  test('un CLIENTE no puede entrar a /admin ni a /vendedor', async ({ page }) => {
    await mockApi(page);
    await page.goto('/');
    await iniciarSesion(page, 'ana@mail.cl', 'Clave1234');
    await expect(page.getByRole('link', { name: 'Panel admin' })).toHaveCount(0);
    await page.goto('/admin/usuarios');
    await expect(page.getByRole('heading', { name: 'Acceso denegado' })).toBeVisible();
    await page.goto('/vendedor');
    await expect(page.getByRole('heading', { name: 'Acceso denegado' })).toBeVisible();
  });

  test('VENDEDOR: solo ve productos y órdenes, sin acciones de edición', async ({ page }) => {
    await mockApi(page);
    await page.goto('/');
    // hay una orden previa de un invitado
    await page.getByTestId('producto').first().getByRole('button', { name: /agregar al carrito/i }).click();
    await page.getByRole('button', { name: /^Carrito \(/ }).click();
    await page.getByRole('button', { name: 'Comprar' }).click();
    await page.getByRole('button', { name: 'Seguir comprando' }).click();

    await iniciarSesion(page, 'vendedor@modava.cl', 'Vende1234');
    await expect(page).toHaveURL('/vendedor/productos');
    await expect(menuPanel(page).getByRole('link')).toHaveText(['Productos', 'Órdenes']);
    await expect(page.getByRole('button', { name: /^Carrito/ })).toHaveCount(0);

    await expect(page.getByTestId('fila-producto')).toHaveCount(8);
    await expect(page.getByRole('button', { name: /nuevo producto|editar|eliminar/i })).toHaveCount(0);

    await page.getByRole('link', { name: 'Ver detalle' }).first().click();
    await expect(page.getByTestId('detalle-stock')).toContainText('49 unidades');

    await menuPanel(page).getByRole('link', { name: 'Órdenes' }).click();
    await expect(page.getByTestId('fila-orden')).toHaveCount(1);
    await page.getByTestId('fila-orden').getByRole('link', { name: 'Ver detalle' }).click();
    await expect(page.getByRole('heading', { name: 'Orden N° 1' })).toBeVisible();
    await expect(page.getByLabel('Estado de la orden')).toHaveCount(0);

    await page.goto('/admin/usuarios');
    await expect(page.getByRole('heading', { name: 'Acceso denegado' })).toBeVisible();
  });

  test('ADMIN: CRUD de productos desde el panel', async ({ page }) => {
    const db = await mockApi(page);
    await page.goto('/');
    await iniciarSesion(page, 'admin@modava.cl', 'Admin1234');
    await expect(page).toHaveURL('/admin/productos');
    await expect(menuPanel(page).getByRole('link')).toHaveText(['Productos', 'Categorías', 'Usuarios', 'Órdenes']);

    // Crear
    await page.getByRole('button', { name: '+ Nuevo producto' }).click();
    const modal = page.getByRole('dialog', { name: 'Nuevo producto' });
    await modal.getByLabel('Nombre').fill('Bufanda de Lana');
    await modal.getByLabel('Categoría').selectOption({ label: 'Accesorios' });
    await modal.getByLabel('Precio (CLP)').fill('12990');
    await modal.getByLabel('Stock').fill('10');
    await modal.getByRole('button', { name: 'Guardar producto' }).click();
    await expect(page.getByRole('status')).toHaveText('Producto "Bufanda de Lana" creado');
    await expect(page.getByTestId('fila-producto')).toHaveCount(9);

    // Editar
    await page.getByRole('button', { name: 'Editar Bufanda de Lana' }).click();
    const editar = page.getByRole('dialog', { name: 'Editar producto' });
    await editar.getByLabel('Precio (CLP)').fill('9990');
    await editar.getByRole('button', { name: 'Guardar producto' }).click();
    await expect(page.getByRole('status')).toHaveText('Producto "Bufanda de Lana" actualizado');
    expect(db.productos.at(-1).precio).toBe(9990);

    // Eliminar (dos clics)
    await page.getByRole('button', { name: 'Eliminar Bufanda de Lana' }).click();
    await page.getByRole('button', { name: 'Confirmar: Eliminar Bufanda de Lana' }).click();
    await expect(page.getByTestId('fila-producto')).toHaveCount(8);

    // La tienda refleja el catálogo del backend
    await page.getByRole('link', { name: 'MODAVA inicio' }).click();
    await expect(page.getByTestId('producto')).toHaveCount(8);
  });

  test('ADMIN: crea un usuario VENDEDOR', async ({ page }) => {
    const db = await mockApi(page);
    await page.goto('/');
    await iniciarSesion(page, 'admin@modava.cl', 'Admin1234');
    await menuPanel(page).getByRole('link', { name: 'Usuarios' }).click();
    await expect(page.getByTestId('fila-usuario')).toHaveCount(3);
    await page.getByLabel('Nombre').fill('Vendedora Dos');
    await page.getByLabel('Correo').fill('v2@modava.cl');
    await page.getByLabel('Contraseña').fill('Vende2026x');
    await page.getByLabel('Rol').selectOption('VENDEDOR');
    await page.getByRole('button', { name: '+ Crear usuario' }).click();
    await expect(page.getByTestId('fila-usuario')).toHaveCount(4);
    expect(db.usuarios.at(-1)).toMatchObject({ correo: 'v2@modava.cl', rol: 'VENDEDOR' });
  });
});
