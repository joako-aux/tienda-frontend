import { useEffect, useMemo, useState } from 'react';
import Hero from '../components/Hero';
import ProductGrid from '../components/ProductGrid';
import { obtenerCatalogo } from '../services/productoService';

export default function TiendaPage({ categoria, busqueda, onRegistrar }) {
  const [productos, setProductos] = useState([]);
  const [desdeServidor, setDesdeServidor] = useState(true);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    obtenerCatalogo().then((r) => {
      setProductos(r.productos);
      setDesdeServidor(r.desdeServidor);
      setCargando(false);
    });
  }, []);

  const visibles = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return productos.filter(
      (p) =>
        (categoria === 'Todo' || p.categoria?.nombre === categoria) &&
        (!q || p.nombre.toLowerCase().includes(q))
    );
  }, [productos, categoria, busqueda]);

  return (
    <>
      <Hero onRegistrar={onRegistrar} />
      {!desdeServidor && (
        <p className="aviso" role="status">
          Sin conexión con el servidor: mostrando catálogo local. Las compras requieren el microservicio activo.
        </p>
      )}
      <ProductGrid productos={visibles} cargando={cargando} titulo={categoria === 'Todo' ? 'Te podría gustar' : categoria} />
    </>
  );
}
