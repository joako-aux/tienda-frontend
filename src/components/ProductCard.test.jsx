import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ProductCard from './ProductCard';
import { useCart } from '../context/CartContext';
import { POLERA, USUARIOS, renderConProviders, sesionGuardada } from '../test/utils';
import * as authService from '../services/authService';

vi.mock('../services/authService');

function Contador() {
  const { unidades } = useCart();
  return <span data-testid="unidades">{unidades}</span>;
}

describe('<ProductCard />', () => {
  it('muestra nombre y precio normal sin sesión', () => {
    renderConProviders(<ProductCard producto={POLERA} />);
    expect(screen.getByRole('heading', { name: POLERA.nombre })).toBeInTheDocument();
    expect(screen.getByText(/9\.990/)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: POLERA.nombre })).toHaveAttribute('src', '/img/polera.svg');
  });

  it('"Agregar al carrito" suma una unidad', async () => {
    const user = userEvent.setup();
    renderConProviders(
      <>
        <ProductCard producto={POLERA} />
        <Contador />
      </>
    );
    await user.click(screen.getByRole('button', { name: /agregar al carrito/i }));
    expect(screen.getByTestId('unidades')).toHaveTextContent('1');
  });

  it('con JWT verificado muestra el precio con 5% menos y el original tachado', async () => {
    sesionGuardada();
    authService.perfil.mockResolvedValue(USUARIOS.CLIENTE);
    renderConProviders(<ProductCard producto={POLERA} />);
    await waitFor(() => expect(screen.getByText(/9\.491/)).toBeInTheDocument()); // 9990 * 0.95
    expect(screen.getByText(/9\.990/)).toHaveClass('precio--tachado');
  });

  it('sin stock muestra "Agotado" deshabilitado', () => {
    renderConProviders(<ProductCard producto={{ ...POLERA, stock: 0 }} />);
    expect(screen.getByRole('button', { name: 'Agotado' })).toBeDisabled();
  });

  it('el VENDEDOR no ve el botón de agregar al carrito', async () => {
    sesionGuardada();
    authService.perfil.mockResolvedValue(USUARIOS.VENDEDOR);
    renderConProviders(<ProductCard producto={POLERA} />);
    await waitFor(() => expect(screen.queryByRole('button', { name: /agregar al carrito/i })).not.toBeInTheDocument());
  });
});
