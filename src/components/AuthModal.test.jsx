import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import AuthModal from './AuthModal';
import { Route, Routes } from 'react-router-dom';
import { USUARIOS, renderConProviders } from '../test/utils';
import * as authService from '../services/authService';
import { ACCESS_KEY, REFRESH_KEY } from '../api/axios';

vi.mock('../services/authService');


describe('<AuthModal />', () => {
  it('valida los campos antes de llamar al servidor', async () => {
    const user = userEvent.setup();
    renderConProviders(<AuthModal modo="registro" onModo={() => {}} onCerrar={() => {}} />);
    await user.type(screen.getByLabelText(/correo/i), 'correo-malo');
    await user.type(screen.getByLabelText(/^contraseña/i), 'corta');
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    expect(screen.getByText('Ingresa un correo válido')).toBeInTheDocument();
    expect(screen.getByText(/mínimo 8 caracteres/i)).toBeInTheDocument();
    expect(authService.registrar).not.toHaveBeenCalled();
  });

  it('login correcto guarda el JWT y cierra el modal', async () => {
    const user = userEvent.setup();
    const onCerrar = vi.fn();
    authService.login.mockResolvedValue({ accessToken: 'jwt-123', refreshToken: 'ref-456', tipo: 'Bearer', usuario: USUARIOS.CLIENTE });
    renderConProviders(<AuthModal modo="login" onModo={() => {}} onCerrar={onCerrar} />);
    await user.type(screen.getByLabelText(/correo/i), 'ana@mail.cl');
    await user.type(screen.getByLabelText(/contraseña/i), 'Clave1234');
    await user.click(screen.getByRole('button', { name: 'Ingresar', exact: true }));
    expect(authService.login).toHaveBeenCalledWith('ana@mail.cl', 'Clave1234');
    expect(localStorage.getItem(ACCESS_KEY)).toBe('jwt-123');
    expect(localStorage.getItem(REFRESH_KEY)).toBe('ref-456');
    expect(onCerrar).toHaveBeenCalled();
  });

  it('muestra el mensaje del microservicio si la contraseña es incorrecta', async () => {
    const user = userEvent.setup();
    authService.login.mockRejectedValue({ response: { status: 401, data: { mensaje: 'Correo o contraseña incorrectos' } } });
    renderConProviders(<AuthModal modo="login" onModo={() => {}} onCerrar={() => {}} />);
    await user.type(screen.getByLabelText(/correo/i), 'ana@mail.cl');
    await user.type(screen.getByLabelText(/contraseña/i), 'mala');
    await user.click(screen.getByRole('button', { name: 'Ingresar', exact: true }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos');
    expect(localStorage.getItem(ACCESS_KEY)).toBeNull();
  });

  it('cliente repetido: muestra el error 409 del servidor', async () => {
    const user = userEvent.setup();
    authService.registrar.mockRejectedValue({ response: { status: 409, data: { mensaje: 'Ya existe un cliente con ese correo' } } });
    renderConProviders(<AuthModal modo="registro" onModo={() => {}} onCerrar={() => {}} />);
    await user.type(screen.getByLabelText(/nombre/i), 'Ana');
    await user.type(screen.getByLabelText(/correo/i), 'ana@mail.cl');
    await user.type(screen.getByLabelText(/^contraseña/i), 'Clave1234');
    await user.type(screen.getByLabelText(/confirmar/i), 'Clave1234');
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Ya existe un cliente con ese correo');
  });

  it('el ADMIN es redirigido a su panel después del login', async () => {
    const user = userEvent.setup();
    authService.login.mockResolvedValue({ accessToken: 'a', refreshToken: 'r', usuario: USUARIOS.ADMIN });
    renderConProviders(
      <Routes>
        <Route path="/" element={<AuthModal modo="login" onModo={() => {}} onCerrar={() => {}} />} />
        <Route path="/admin" element={<p>PANEL ADMIN</p>} />
      </Routes>
    );
    await user.type(screen.getByLabelText(/correo/i), 'admin@modava.cl');
    await user.type(screen.getByLabelText(/contraseña/i), 'Admin1234');
    await user.click(screen.getByRole('button', { name: 'Ingresar', exact: true }));
    expect(await screen.findByText('PANEL ADMIN')).toBeInTheDocument();
  });
});
