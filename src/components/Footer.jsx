export default function Footer() {
  return (
    <footer className="footer">
      <div className="contenedor footer__cols">
        <div>
          <h4>Contáctanos</h4>
          <p>contacto@modava.cl</p>
          <p>+56 2 2345 6789</p>
        </div>
        <div>
          <h4>Nosotros</h4>
          <p>Quiénes somos</p>
          <p>Trabaja con nosotros</p>
        </div>
        <div>
          <h4>Ayuda</h4>
          <p>Cambios y devoluciones</p>
          <p>Seguimiento de pedido</p>
        </div>
        <div>
          <h4>Compra segura</h4>
          <div className="pagos">
            <span>VISA</span>
            <span>Mastercard</span>
            <span>Débito</span>
          </div>
        </div>
      </div>
      <p className="footer__legal">© {new Date().getFullYear()} MODAVA · Proyecto académico Fullstack</p>
    </footer>
  );
}
