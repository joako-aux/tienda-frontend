import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CartProvider, useCart } from './CartContext';
import { JEANS, POLERA } from '../test/utils';

const wrapper = ({ children }) => <CartProvider>{children}</CartProvider>;

describe('CartContext', () => {
  it('agrega productos y suma cantidades del mismo producto', () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    act(() => result.current.agregar(POLERA));
    act(() => result.current.agregar(POLERA));
    act(() => result.current.agregar(JEANS));
    expect(result.current.items).toHaveLength(2);
    expect(result.current.items[0].cantidad).toBe(2);
    expect(result.current.unidades).toBe(3);
  });

  it('cambiar cantidad a 0 elimina la línea y vaciar deja el carrito vacío', () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    act(() => result.current.agregar(POLERA));
    act(() => result.current.agregar(JEANS));
    act(() => result.current.cambiarCantidad(POLERA.id, 0));
    expect(result.current.items.map((i) => i.id)).toEqual([JEANS.id]);
    act(() => result.current.vaciar());
    expect(result.current.items).toEqual([]);
  });
});
