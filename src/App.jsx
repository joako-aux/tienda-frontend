import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import AuthModal from './components/AuthModal';
import ProtectedRoute from './components/ProtectedRoute';
import TiendaPage from './pages/TiendaPage';
import MisComprasPage from './pages/MisComprasPage';
import AccesoDenegadoPage from './pages/AccesoDenegadoPage';
import PanelLayout from './pages/panel/PanelLayout';
import ProductosPanel from './pages/panel/ProductosPanel';
import ProductoDetallePanel from './pages/panel/ProductoDetallePanel';
import CategoriasPanel from './pages/panel/CategoriasPanel';
import UsuariosPanel from './pages/panel/UsuariosPanel';
import OrdenesPanel from './pages/panel/OrdenesPanel';
import OrdenDetallePanel from './pages/panel/OrdenDetallePanel';

export default function App() {
  const [categoria, setCategoria] = useState('Todo');
  const [busqueda, setBusqueda] = useState('');
  const [modal, setModal] = useState(null); // null | 'login' | 'registro'
  const location = useLocation();
  const navigate = useNavigate();

  // Si una ruta protegida nos mandó de vuelta sin sesión, abrimos el login
  useEffect(() => {
    if (location.state?.pedirLogin) setModal('login');
  }, [location.state]);

  const elegirCategoria = (c) => {
    setCategoria(c);
    if (location.pathname !== '/') navigate('/');
  };

  return (
    <>
      <Header
        categoria={categoria}
        onCategoria={elegirCategoria}
        busqueda={busqueda}
        onBusqueda={setBusqueda}
        onIngresar={() => setModal('login')}
        onRegistrar={() => setModal('registro')}
      />
      <main className="main">
        <Routes>
          <Route path="/" element={<TiendaPage categoria={categoria} busqueda={busqueda} onRegistrar={() => setModal('registro')} />} />

          <Route
            path="/mis-compras"
            element={
              <ProtectedRoute roles={['CLIENTE']}>
                <MisComprasPage />
              </ProtectedRoute>
            }
          />

          {/* ADMIN: acceso total */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['ADMIN']}>
                <PanelLayout rol="ADMIN" />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="productos" replace />} />
            <Route path="productos" element={<ProductosPanel base="/admin" />} />
            <Route path="productos/:id" element={<ProductoDetallePanel base="/admin" />} />
            <Route path="categorias" element={<CategoriasPanel />} />
            <Route path="usuarios" element={<UsuariosPanel />} />
            <Route path="ordenes" element={<OrdenesPanel base="/admin" />} />
            <Route path="ordenes/:id" element={<OrdenDetallePanel base="/admin" />} />
          </Route>

          {/* VENDEDOR: solo ver productos y órdenes (sin acciones de edición) */}
          <Route
            path="/vendedor"
            element={
              <ProtectedRoute roles={['VENDEDOR']}>
                <PanelLayout rol="VENDEDOR" />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="productos" replace />} />
            <Route path="productos" element={<ProductosPanel base="/vendedor" soloLectura />} />
            <Route path="productos/:id" element={<ProductoDetallePanel base="/vendedor" />} />
            <Route path="ordenes" element={<OrdenesPanel base="/vendedor" />} />
            <Route path="ordenes/:id" element={<OrdenDetallePanel base="/vendedor" soloLectura />} />
          </Route>

          <Route path="/acceso-denegado" element={<AccesoDenegadoPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <CartDrawer onIngresar={() => setModal('login')} />
      {modal && <AuthModal modo={modal} onModo={setModal} onCerrar={() => setModal(null)} />}
    </>
  );
}
