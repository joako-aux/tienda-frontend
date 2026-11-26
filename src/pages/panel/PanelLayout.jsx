import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Menú lateral según el rol. Al VENDEDOR solo se le muestran Productos y Órdenes:
 * el resto de las opciones ni siquiera aparecen en su vista.
 */
export const MENU_POR_ROL = {
  ADMIN: [
    { to: 'productos', texto: 'Productos' },
    { to: 'categorias', texto: 'Categorías' },
    { to: 'usuarios', texto: 'Usuarios' },
    { to: 'ordenes', texto: 'Órdenes' },
  ],
  VENDEDOR: [
    { to: 'productos', texto: 'Productos' },
    { to: 'ordenes', texto: 'Órdenes' },
  ],
};

export default function PanelLayout({ rol }) {
  const { usuario } = useAuth();
  return (
    <div className="panel contenedor">
      <aside className="panel__menu">
        <p className="panel__titulo">{rol === 'ADMIN' ? 'Administración' : 'Vendedor'}</p>
        <p className="panel__usuario">{usuario?.nombre}</p>
        <nav aria-label="Menú del panel">
          {MENU_POR_ROL[rol].map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `panel__link ${isActive ? 'is-activo' : ''}`}>
              {item.texto}
            </NavLink>
          ))}
        </nav>
      </aside>
      <section className="panel__contenido">
        <Outlet />
      </section>
    </div>
  );
}
