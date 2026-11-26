import { useEffect, useState } from 'react';
import { mias } from '../services/boletaService';
import { mensajeError } from '../api/axios';
import { formatoCLP, formatoFecha } from '../utils/precios';

export default function MisComprasPage() {
  const [boletas, setBoletas] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    mias()
      .then(setBoletas)
      .catch((e) => setError(mensajeError(e, 'No se pudieron cargar tus compras')));
  }, []);

  return (
    <section className="contenedor seccion">
      <h1 className="seccion__titulo">Mis compras</h1>
      {error && <p className="error" role="alert">{error}</p>}
      {!boletas && !error && <p className="vacio">Cargando…</p>}
      {boletas?.length === 0 && <p className="vacio">Todavía no tienes compras.</p>}
      <div className="lista-boletas">
        {boletas?.map((b) => (
          <article key={b.idBoleta} className="boleta-card" data-testid="mi-boleta">
            <header>
              <strong>Boleta N° {b.idBoleta}</strong>
              <span className={`estado estado--${b.estado.toLowerCase()}`}>{b.estado}</span>
            </header>
            <p className="boleta-card__fecha">{formatoFecha(b.fecha)}</p>
            <p>{b.descripcion}</p>
            <p>
              {b.cantidad} {b.cantidad === 1 ? 'producto' : 'productos'} · Total <strong>{formatoCLP(b.total)}</strong>
              {b.descuentoAplicado && <span className="tag-desc"> −5% aplicado</span>}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
