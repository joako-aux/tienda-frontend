import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatoCLP, precioFinal } from '../utils/precios';

export default function ProductCard({ producto }) {
  const { verificado, tieneRol } = useAuth();
  const { agregar } = useCart();
  const [favorito, setFavorito] = useState(false);
  const [agregado, setAgregado] = useState(false);

  const handleAgregar = () => {
    agregar(producto);
    setAgregado(true);
    setTimeout(() => setAgregado(false), 1200);
  };

  return (
    <article className="card" data-testid="producto">
      <div className="card__media">
        <img src={producto.imagen} alt={producto.nombre} loading="lazy" />
        <span className="card__tag">{producto.categoria?.nombre}</span>
        <button
          type="button"
          className={`card__fav ${favorito ? 'is-on' : ''}`}
          aria-label={favorito ? 'Quitar de favoritos' : 'Agregar a favoritos'}
          aria-pressed={favorito}
          onClick={() => setFavorito((f) => !f)}
        >
          {favorito ? '♥' : '♡'}
        </button>
      </div>
      <div className="card__body">
        <h3 className="card__nombre">{producto.nombre}</h3>
        <div className="card__precios">
          {verificado ? (
            <>
              <span className="precio precio--oferta">{formatoCLP(precioFinal(producto.precio, true))}</span>
              <span className="precio precio--tachado">{formatoCLP(producto.precio)}</span>
            </>
          ) : (
            <span className="precio">{formatoCLP(producto.precio)}</span>
          )}
        </div>
        {tieneRol('VENDEDOR') ? null : producto.stock === 0 ? (
          <button type="button" className="btn btn--full" disabled>Agotado</button>
        ) : (
          <button type="button" className="btn btn--negro btn--full" onClick={handleAgregar}>
            {agregado ? '✓ Agregado' : 'Agregar al carrito'}
          </button>
        )}
      </div>
    </article>
  );
}
