import { useEffect, useState } from 'react';

/** Botón de eliminar en dos pasos (evita borrados accidentales sin usar window.confirm). */
export default function BotonConfirmar({ onConfirmar, texto = 'Eliminar', etiqueta, className = '' }) {
  const [pidiendo, setPidiendo] = useState(false);

  useEffect(() => {
    if (!pidiendo) return undefined;
    const t = setTimeout(() => setPidiendo(false), 3000);
    return () => clearTimeout(t);
  }, [pidiendo]);

  return (
    <button
      type="button"
      className={`btn-mini btn-mini--peligro ${className}`}
      aria-label={pidiendo ? `Confirmar: ${etiqueta || texto}` : etiqueta || texto}
      onClick={() => {
        if (pidiendo) {
          setPidiendo(false);
          onConfirmar();
        } else {
          setPidiendo(true);
        }
      }}
    >
      {pidiendo ? '¿Confirmar?' : texto}
    </button>
  );
}
