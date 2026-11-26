import { useAuth } from '../context/AuthContext';

export default function Hero({ onRegistrar }) {
  const { verificado } = useAuth();
  return (
    <section className="hero">
      <div className="hero__panel hero__panel--a">
        <p className="hero__kicker">Nueva colección</p>
        <h1 className="hero__titulo">
          Primavera
          <br />
          Verano
        </h1>
        <a href="#productos" className="btn btn--blanco">
          Shop now
        </a>
      </div>
      <div className="hero__panel hero__panel--b">
        <p className="hero__kicker">Clientes registrados</p>
        <p className="hero__grande">-5%</p>
        <p className="hero__texto">en todo tu carrito al iniciar sesión</p>
        {!verificado && (
          <button type="button" className="btn btn--rojo" onClick={onRegistrar}>
            Crear mi cuenta
          </button>
        )}
      </div>
    </section>
  );
}
