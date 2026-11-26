import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useEffect } from 'react';
import { describe, expect, it, vi } from 'vitest';
import CartDrawer from './CartDrawer';
import { useCart } from '../context/CartContext';
import { JEANS, POLERA, USUARIOS, renderConProviders, sesionGuardada } from '../test/utils';
import * as authService from '../services/authService';
import * as boletaService from '../services/boletaService';

vi.mock('../services/authService');
vi.mock('../services/boletaService');

function AbrirCarrito() {
  const { abrir } = useCart();
  useEffect(abrir, [abrir]);
  return null;
}

const carrito = [
  { ...POLERA, cantidad: 2 },
  { ...JEANS, cantidad: 1 },
]; // subtotal 44.970

const montar = () =>
  renderConProviders(
    <>
      <AbrirCarrito />
      <CartDrawer onIngresar={() => {}} />
    </>,
    { carrito }
  );

const sinEspacios = (el) => el.textContent.replace(/\s/g, '');

describe('<CartDrawer />', () => {
  it('sin sesión: total = subtotal e invita a iniciar sesión', () => {
    montar();
    expect(screen.getAllByTestId('linea-carrito')).toHaveLength(2);
    expect(sinEspacios(screen.getByTestId('total'))).toBe('$44.970');
    expect(screen.queryByTestId('descuento')).not.toBeInTheDocument();
    expect(screen.getByText(/obtén 5% de descuento/i)).toBeInTheDocument();
  });

  it('con JWT verificado aplica 5% de descuento', async () => {
    sesionGuardada();
    authService.perfil.mockResolvedValue(USUARIOS.CLIENTE);
    montar();
    await waitFor(() => expect(screen.getByTestId('descuento')).toBeInTheDocument());
    expect(sinEspacios(screen.getByTestId('descuento'))).toBe('−$2.247');
    expect(sinEspacios(screen.getByTestId('total'))).toBe('$42.723');
  });

  it('botones + y − cambian la cantidad', async () => {
    const user = userEvent.setup();
    montar();
    await user.click(screen.getByRole('button', { name: `Sumar ${JEANS.nombre}` }));
    expect(screen.getByLabelText(`Cantidad ${JEANS.nombre}`)).toHaveTextContent('2');
    await user.click(screen.getByRole('button', { name: `Restar ${POLERA.nombre}` }));
    expect(screen.getByLabelText(`Cantidad ${POLERA.nombre}`)).toHaveTextContent('1');
  });

  it('al comprar envía el carrito y muestra el N° de compra guardado', async () => {
    const user = userEvent.setup();
    boletaService.comprar.mockResolvedValue({
      idBoleta: 15,
      descripcion: 'Polera Básica Algodón x2, Jeans Slim Fit x1',
      total: 44970,
      cantidad: 3,
    });
    montar();
    await user.click(screen.getByRole('button', { name: 'Comprar' }));
    expect(boletaService.comprar).toHaveBeenCalledWith([
      expect.objectContaining({ id: 1, cantidad: 2 }),
      expect.objectContaining({ id: 2, cantidad: 1 }),
    ]);
    expect(await screen.findByTestId('id-compra')).toHaveTextContent('15');
    expect(screen.getByText(/gracias por tu compra/i)).toBeInTheDocument();
  });

  it('muestra el error del servidor si la compra falla', async () => {
    const user = userEvent.setup();
    boletaService.comprar.mockRejectedValue({ code: 'ERR_NETWORK' });
    montar();
    await user.click(screen.getByRole('button', { name: 'Comprar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo conectar con el servidor');
  });
});
