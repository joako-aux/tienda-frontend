import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { comprar } from '../services/boletaService';
import { mensajeError } from '../api/axios';
import { calcularTotales, formatoCLP, precioFinal } from '../utils/precios';

export default function CartDrawer({ onIngresar }) {
  const { verificado } = useAuth();
  const { items, abierto, cerrar, cambiarCantidad, quitar, vaciar } = useCart();
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [compra, setCompra] = useState(null);

  const { subtotal, descuento, total } = calcularTotales(items, verificado);

  const handleComprar = async () => {
    setError('');
    setEnviando(true);
    try {
      const resultado = await comprar(items);
      setCompra(resultado);
      vaciar();
    } catch (e) {
      setError(mensajeError(e, 'No se pudo completar la compra'));
    } finally {
      setEnviando(false);
    }
  };

  const handleCerrar = () => {
    cerrar();
    setCompra(null);
    setError('');
  };

  if (!abierto) return null;

  return (
    <div className="overlay" onClick={handleCerrar}>
      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de compras"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer__head">
          <h2>Mi carrito</h2>
          <button type="button" className="cerrar" aria-label="Cerrar carrito" onClick={handleCerrar}>
            ×
          </button>
        </div>

        {compra ? (
          <div className="exito" role="status">
            <p className="exito__icono">✓</p>
            <h3>¡Gracias por tu compra!</h3>
            <p>
              N° de boleta: <strong data-testid="id-compra">{compra.idBoleta}</strong>
            </p>
            <p className="exito__detalle">{compra.descripcion}</p>
            <p>
              {compra.cantidad} {compra.cantidad === 1 ? 'producto' : 'productos'} · Total{' '}
              <strong>{formatoCLP(compra.total)}</strong>
            </p>
            <button type="button" className="btn btn--negro btn--full" onClick={handleCerrar}>
              Seguir comprando
            </button>
          </div>
        ) : items.length === 0 ? (
          <p className="vacio">Tu carrito está vacío.</p>
        ) : (
          <>
            <ul className="drawer__lista">
              {items.map((i) => (
                <li key={i.id} className="linea" data-testid="linea-carrito">
                  <img src={i.imagen} alt="" />
                  <div className="linea__info">
                    <p className="linea__nombre">{i.nombre}</p>
                    <p className="linea__precio">
                      {formatoCLP(precioFinal(i.precio, verificado))}
                      {verificado && <s>{formatoCLP(i.precio)}</s>}
                    </p>
                    <div className="qty">
                      <button type="button" aria-label={`Restar ${i.nombre}`} onClick={() => cambiarCantidad(i.id, i.cantidad - 1)}>
                        −
                      </button>
                      <span aria-label={`Cantidad ${i.nombre}`}>{i.cantidad}</span>
                      <button type="button" aria-label={`Sumar ${i.nombre}`} onClick={() => cambiarCantidad(i.id, i.cantidad + 1)}>
                        +
                      </button>
                    </div>
                  </div>
                  <button type="button" className="link linea__quitar" onClick={() => quitar(i.id)}>
                    Quitar
                  </button>
                </li>
              ))}
            </ul>

            <div className="resumen">
              <div className="resumen__fila">
                <span>Subtotal</span>
                <span data-testid="subtotal">{formatoCLP(subtotal)}</span>
              </div>
              {verificado ? (
                <div className="resumen__fila resumen__fila--desc">
                  <span>Descuento cliente verificado (5%)</span>
                  <span data-testid="descuento">−{formatoCLP(descuento)}</span>
                </div>
              ) : (
                <p className="resumen__hint">
                  <button type="button" className="link" onClick={onIngresar}>
                    Inicia sesión
                  </button>{' '}
                  y obtén 5% de descuento.
                </p>
              )}
              <div className="resumen__fila resumen__fila--total">
                <span>Total</span>
                <span data-testid="total">{formatoCLP(total)}</span>
              </div>
              {error && (
                <p className="error" role="alert">
                  {error}
                </p>
              )}
              <button type="button" className="btn btn--rojo btn--full" onClick={handleComprar} disabled={enviando}>
                {enviando ? 'Procesando…' : 'Comprar'}
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
