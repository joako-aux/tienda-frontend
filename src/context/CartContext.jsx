import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children, inicial = [] }) {
  const [items, setItems] = useState(inicial);
  const [abierto, setAbierto] = useState(false);

  const agregar = useCallback((producto) => {
    setItems((prev) => {
      const existe = prev.find((i) => i.id === producto.id);
      if (existe) {
        return prev.map((i) => (i.id === producto.id ? { ...i, cantidad: Math.min(i.cantidad + 1, 99) } : i));
      }
      const { id, nombre, precio, imagen } = producto;
      return [...prev, { id, nombre, precio, imagen, cantidad: 1 }];
    });
  }, []);

  const cambiarCantidad = useCallback((id, cantidad) => {
    setItems((prev) =>
      cantidad <= 0
        ? prev.filter((i) => i.id !== id)
        : prev.map((i) => (i.id === id ? { ...i, cantidad: Math.min(cantidad, 99) } : i))
    );
  }, []);

  const quitar = useCallback((id) => setItems((prev) => prev.filter((i) => i.id !== id)), []);
  const vaciar = useCallback(() => setItems([]), []);

  const valor = useMemo(
    () => ({
      items,
      abierto,
      abrir: () => setAbierto(true),
      cerrar: () => setAbierto(false),
      agregar,
      cambiarCantidad,
      quitar,
      vaciar,
      unidades: items.reduce((a, i) => a + i.cantidad, 0),
    }),
    [items, abierto, agregar, cambiarCantidad, quitar, vaciar]
  );

  return <CartContext.Provider value={valor}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de <CartProvider>');
  return ctx;
}
