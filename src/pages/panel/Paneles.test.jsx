import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import PanelLayout from './PanelLayout';
import ProductosPanel from './ProductosPanel';
import OrdenDetallePanel from './OrdenDetallePanel';
import * as authService from '../../services/authService';
import * as productoService from '../../services/productoService';
import * as categoriaService from '../../services/categoriaService';
import * as boletaService from '../../services/boletaService';
import { JEANS, POLERA, USUARIOS, renderConProviders, sesionGuardada } from '../../test/utils';

vi.mock('../../services/authService');
vi.mock('../../services/productoService');
vi.mock('../../services/categoriaService');
vi.mock('../../services/boletaService');

const BOLETA = {
  idBoleta: 7,
  fecha: '2026-11-24T10:00:00',
  cliente: 'Ana Pérez',
  correoCliente: 'ana@mail.cl',
  descripcion: 'Polera Básica Algodón x2',
  cantidad: 2,
  subtotal: 19980,
  descuento: 999,
  total: 18981,
  descuentoAplicado: true,
  estado: 'PAGADA',
  detalles: [{ idDetalle: 1, idProducto: 1, descripcion: 'Polera Básica Algodón', cantidad: 2, valorUnitario: 9491, subtotal: 18982 }],
};

function comoRol(rol) {
  sesionGuardada();
  authService.perfil.mockResolvedValue(USUARIOS[rol]);
}

describe('Menú del panel según rol', () => {
  it('ADMIN ve Productos, Categorías, Usuarios y Órdenes', () => {
    renderConProviders(<PanelLayout rol="ADMIN" />);
    const menu = screen.getByRole('navigation', { name: 'Menú del panel' });
    expect(within(menu).getAllByRole('link').map((a) => a.textContent)).toEqual(['Productos', 'Categorías', 'Usuarios', 'Órdenes']);
  });

  it('VENDEDOR solo ve Productos y Órdenes (lo demás no aparece)', () => {
    renderConProviders(<PanelLayout rol="VENDEDOR" />);
    const menu = screen.getByRole('navigation', { name: 'Menú del panel' });
    expect(within(menu).getAllByRole('link').map((a) => a.textContent)).toEqual(['Productos', 'Órdenes']);
    expect(screen.queryByText('Usuarios')).not.toBeInTheDocument();
  });
});

describe('<ProductosPanel />', () => {
  it('en modo vendedor (solo lectura) no hay crear, editar ni eliminar', async () => {
    comoRol('VENDEDOR');
    productoService.listar.mockResolvedValue([POLERA, JEANS]);
    renderConProviders(<ProductosPanel base="/vendedor" soloLectura />);
    expect(await screen.findAllByTestId('fila-producto')).toHaveLength(2);
    expect(screen.getAllByRole('link', { name: 'Ver detalle' })[0]).toHaveAttribute('href', '/vendedor/productos/1');
    expect(screen.queryByRole('button', { name: /nuevo producto/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /editar/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /eliminar/i })).not.toBeInTheDocument();
  });

  it('el ADMIN crea un producto con el formulario', async () => {
    const user = userEvent.setup();
    comoRol('ADMIN');
    productoService.listar.mockResolvedValue([POLERA]);
    categoriaService.listar.mockResolvedValue([{ id: 1, nombre: 'Mujer' }, { id: 4, nombre: 'Accesorios' }]);
    productoService.crear.mockResolvedValue({ id: 9, nombre: 'Bufanda' });

    renderConProviders(<ProductosPanel base="/admin" />);
    await user.click(await screen.findByRole('button', { name: /nuevo producto/i }));
    const modal = screen.getByRole('dialog', { name: 'Nuevo producto' });

    await user.click(within(modal).getByRole('button', { name: /guardar producto/i }));
    expect(within(modal).getByText('El nombre es obligatorio')).toBeInTheDocument();
    expect(productoService.crear).not.toHaveBeenCalled();

    await user.type(within(modal).getByLabelText(/^Nombre/), 'Bufanda') // la etiqueta incluye el mensaje de error;
    await user.selectOptions(within(modal).getByLabelText(/^Categoría/), '4');
    await user.type(within(modal).getByLabelText(/^Precio/), '12990');
    await user.type(within(modal).getByLabelText(/^Stock/), '10');
    await user.click(within(modal).getByRole('button', { name: /guardar producto/i }));

    expect(productoService.crear).toHaveBeenCalledWith(
      expect.objectContaining({ nombre: 'Bufanda', precio: 12990, stock: 10, idCategoria: 4 })
    );
    expect(await screen.findByRole('status')).toHaveTextContent('Producto "Bufanda" creado');
  });

  it('eliminar pide confirmación con un segundo clic', async () => {
    const user = userEvent.setup();
    comoRol('ADMIN');
    productoService.listar.mockResolvedValue([POLERA]);
    productoService.eliminar.mockResolvedValue({});
    renderConProviders(<ProductosPanel base="/admin" />);

    await user.click(await screen.findByRole('button', { name: `Eliminar ${POLERA.nombre}` }));
    expect(productoService.eliminar).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: `Confirmar: Eliminar ${POLERA.nombre}` }));
    expect(productoService.eliminar).toHaveBeenCalledWith(1);
  });
});

describe('<OrdenDetallePanel />', () => {
  const montar = (soloLectura) =>
    renderConProviders(
      <Routes>
        <Route path="/panel/ordenes/:id" element={<OrdenDetallePanel base="/panel" soloLectura={soloLectura} />} />
      </Routes>,
      { ruta: '/panel/ordenes/7' }
    );

  it('el vendedor ve el detalle sin poder cambiar el estado', async () => {
    comoRol('VENDEDOR');
    boletaService.obtener.mockResolvedValue(BOLETA);
    montar(true);
    expect(await screen.findByRole('heading', { name: 'Orden N° 7' })).toBeInTheDocument();
    expect(screen.getByRole('table', { name: 'Detalle de la orden' })).toHaveTextContent('Polera Básica Algodón');
    expect(screen.queryByLabelText('Estado de la orden')).not.toBeInTheDocument();
  });

  it('el admin cambia el estado de la orden', async () => {
    const user = userEvent.setup();
    comoRol('ADMIN');
    boletaService.obtener.mockResolvedValue(BOLETA);
    boletaService.cambiarEstado.mockResolvedValue({ ...BOLETA, estado: 'DESPACHADA' });
    montar(false);
    await user.selectOptions(await screen.findByLabelText('Estado de la orden'), 'DESPACHADA');
    await user.click(screen.getByRole('button', { name: 'Guardar estado' }));
    expect(boletaService.cambiarEstado).toHaveBeenCalledWith('7', 'DESPACHADA');
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('DESPACHADA'));
  });
});
