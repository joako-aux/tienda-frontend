import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { CartProvider } from '../context/CartContext';
import { ACCESS_KEY, REFRESH_KEY } from '../api/axios';

/** Renderiza con router + providers reales de sesión y carrito. */
export function renderConProviders(ui, { carrito = [], ruta = '/' } = {}) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <AuthProvider>
        <CartProvider inicial={carrito}>{ui}</CartProvider>
      </AuthProvider>
    </MemoryRouter>
  );
}

/** Simula una sesión guardada (como si el usuario hubiera iniciado sesión antes de recargar). */
export function sesionGuardada() {
  localStorage.setItem(ACCESS_KEY, 'access-jwt');
  localStorage.setItem(REFRESH_KEY, 'refresh-jwt');
}

export const USUARIOS = {
  ADMIN: { id: 1, nombre: 'Administrador', correo: 'admin@modava.cl', rol: 'ADMIN' },
  VENDEDOR: { id: 2, nombre: 'Vendedor Tienda', correo: 'vendedor@modava.cl', rol: 'VENDEDOR' },
  CLIENTE: { id: 3, nombre: 'Ana Pérez', correo: 'ana@mail.cl', rol: 'CLIENTE' },
};

const MUJER = { id: 1, nombre: 'Mujer' };
const HOMBRE = { id: 2, nombre: 'Hombre' };
export const POLERA = { id: 1, nombre: 'Polera Básica Algodón', precio: 9990, stock: 50, categoria: MUJER, imagen: '/img/polera.svg' };
export const JEANS = { id: 2, nombre: 'Jeans Slim Fit', precio: 24990, stock: 40, categoria: HOMBRE, imagen: '/img/jeans.svg' };
