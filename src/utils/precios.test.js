import { describe, expect, it } from 'vitest';
import { calcularTotales, formatoCLP, precioFinal, validarLogin, validarRegistro } from './precios';

describe('precios', () => {
  const items = [
    { id: 1, precio: 9990, cantidad: 2 },
    { id: 2, precio: 24990, cantidad: 1 },
  ];

  it('sin verificar no hay descuento', () => {
    expect(calcularTotales(items, false)).toEqual({ subtotal: 44970, descuento: 0, total: 44970, unidades: 3 });
  });

  it('cliente verificado paga 5% menos', () => {
    const t = calcularTotales(items, true);
    expect(t.total).toBe(9491 * 2 + 23741); // 42.723: 5% por unidad, igual que el backend
    expect(t.descuento).toBe(44970 - 42723);
  });

  it('precio unitario con descuento', () => {
    expect(precioFinal(10000, true)).toBe(9500);
    expect(precioFinal(10000, false)).toBe(10000);
  });

  it('formatea en pesos chilenos', () => {
    expect(formatoCLP(24990).replace(/\s/g, '')).toBe('$24.990');
  });
});

describe('validaciones', () => {
  it('rechaza correo y contraseña débiles en registro', () => {
    const e = validarRegistro({ nombre: 'A', correo: 'malo', password: 'abc', confirmar: 'x' });
    expect(Object.keys(e)).toEqual(['nombre', 'correo', 'password', 'confirmar']);
  });

  it('acepta un registro válido', () => {
    expect(validarRegistro({ nombre: 'Ana', correo: 'ana@mail.cl', password: 'Clave1234', confirmar: 'Clave1234' })).toEqual({});
  });

  it('login exige correo válido y contraseña', () => {
    expect(validarLogin({ correo: '', password: '' })).toHaveProperty('correo');
    expect(validarLogin({ correo: 'a@b.cl', password: 'x' })).toEqual({});
  });
});
