import ProductCard from './ProductCard';

export default function ProductGrid({ productos, cargando, titulo = 'Te podría gustar' }) {
  return (
    <section id="productos" className="contenedor seccion">
      <h2 className="seccion__titulo">{titulo}</h2>
      {cargando ? (
        <p className="vacio">Cargando productos…</p>
      ) : productos.length === 0 ? (
        <p className="vacio">No encontramos productos con ese filtro.</p>
      ) : (
        <div className="grid">
          {productos.map((p) => (
            <ProductCard key={p.id} producto={p} />
          ))}
        </div>
      )}
    </section>
  );
}
