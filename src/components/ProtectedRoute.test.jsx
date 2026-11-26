import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import ProtectedRoute from './ProtectedRoute';
import * as authService from '../services/authService';
import { USUARIOS, renderConProviders, sesionGuardada } from '../test/utils';

vi.mock('../services/authService');

const app = (
  <Routes>
    <Route path="/" element={<p>TIENDA</p>} />
    <Route path="/acceso-denegado" element={<p>DENEGADO</p>} />
    <Route
      path="/admin"
      element={
        <ProtectedRoute roles={['ADMIN']}>
          <p>PANEL ADMIN</p>
        </ProtectedRoute>
      }
    />
  </Routes>
);

describe('<ProtectedRoute />', () => {
  it('sin sesión redirige a la tienda', () => {
    renderConProviders(app, { ruta: '/admin' });
    expect(screen.getByText('TIENDA')).toBeInTheDocument();
  });

  it('un CLIENTE no puede entrar al panel admin', async () => {
    sesionGuardada();
    authService.perfil.mockResolvedValue(USUARIOS.CLIENTE);
    renderConProviders(app, { ruta: '/admin' });
    expect(await screen.findByText('DENEGADO')).toBeInTheDocument();
  });

  it('un VENDEDOR tampoco', async () => {
    sesionGuardada();
    authService.perfil.mockResolvedValue(USUARIOS.VENDEDOR);
    renderConProviders(app, { ruta: '/admin' });
    expect(await screen.findByText('DENEGADO')).toBeInTheDocument();
  });

  it('el ADMIN entra, y la sesión se recupera tras recargar (token guardado)', async () => {
    sesionGuardada();
    authService.perfil.mockResolvedValue(USUARIOS.ADMIN);
    renderConProviders(app, { ruta: '/admin' });
    expect(screen.getByText(/verificando sesión/i)).toBeInTheDocument();
    expect(await screen.findByText('PANEL ADMIN')).toBeInTheDocument();
  });
});
