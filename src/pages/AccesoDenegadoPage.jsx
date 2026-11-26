import { Link } from 'react-router-dom';

export default function AccesoDenegadoPage() {
  return (
    <section className="contenedor seccion pagina-mensaje">
      <p className="pagina-mensaje__codigo">403</p>
      <h1 className="seccion__titulo">Acceso denegado</h1>
      <p>Tu usuario no tiene permisos para ver esta sección.</p>
      <Link className="btn btn--negro" to="/">
        Volver a la tienda
      </Link>
    </section>
  );
}
