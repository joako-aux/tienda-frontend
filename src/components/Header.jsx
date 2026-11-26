import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const CATEGORIAS = ['Todo', 'Mujer', 'Hombre', 'Kids', 'Accesorios'];

export default function Header({ categoria, onCategoria, busqueda, onBusqueda, onIngresar, onRegistrar }) {
  const { usuario, verificado, logout, tieneRol } = useAuth();
  const { unidades, abrir } = useCart();
  const navigate = useNavigate();
  const esVendedor = tieneRol('VENDEDOR');

  const salir = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="header">
      <div className="utilbar">
        <div className="contenedor utilbar__inner">
          <span>Ayuda</span>
          <span>Tiendas</span>
          <span>
            Tarjeta MODAVA <strong>¡Solicítala!</strong>
          </span>
        </div>
      </div>

      <div className="promobar">
        {verificado
          ? '★ Cliente verificado: tienes 5% de descuento en todo tu carrito'
          : 'Regístrate y recibe 5% de descuento en tu compra · Envío gratis sobre $39.990'}
      </div>

      <div className="contenedor header__main">
        <Link className="logo" to="/" aria-label="MODAVA inicio">
          MODA<span>VA</span>
        </Link>

        <nav className="nav" aria-label="Categorías">
          {CATEGORIAS.map((c) => (
            <button
              key={c}
              type="button"
              className={`nav__link ${categoria === c ? 'is-activo' : ''}`}
              onClick={() => onCategoria(c)}
            >
              {c}
            </button>
          ))}
        </nav>

        <div className="header__acciones">
          <input
            className="buscador"
            type="search"
            placeholder="¿Qué estás buscando?"
            aria-label="Buscar productos"
            value={busqueda}
            onChange={(e) => onBusqueda(e.target.value)}
          />

          {usuario ? (
            <div className="cuenta">
              <span className="cuenta__hola">
                Hola, <strong>{usuario.nombre.split(' ')[0]}</strong>
                {verificado && <span className="badge-ok" title="JWT verificado">✓</span>}
              </span>
              {/* Enlaces según el rol: cada usuario solo ve lo que puede usar */}
              {tieneRol('ADMIN') && <Link className="link link--rol" to="/admin">Panel admin</Link>}
              {esVendedor && <Link className="link link--rol" to="/vendedor">Panel vendedor</Link>}
              {tieneRol('CLIENTE') && <Link className="link" to="/mis-compras">Mis compras</Link>}
              <button type="button" className="link" onClick={salir}>
                Salir
              </button>
            </div>
          ) : (
            <div className="cuenta">
              <button type="button" className="link" onClick={onIngresar}>
                Ingresar
              </button>
              <span className="sep">|</span>
              <button type="button" className="link" onClick={onRegistrar}>
                Crear cuenta
              </button>
            </div>
          )}

          {!esVendedor && (
          <button type="button" className="carrito-btn" onClick={abrir} aria-label={`Carrito (${unidades})`}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M6 7h12l-1 13H7L6 7Z" />
              <path d="M9 7a3 3 0 0 1 6 0" />
            </svg>
            {unidades > 0 && <span className="carrito-btn__count" data-testid="contador-carrito">{unidades}</span>}
          </button>
          )}
        </div>
      </div>
    </header>
  );
}
