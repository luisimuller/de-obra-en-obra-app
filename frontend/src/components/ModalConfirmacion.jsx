import { useEffect } from "react";
import "./ModalConfirmacion.css";

function ModalConfirmacion({
  abierto,
  titulo,
  mensaje,
  textoConfirmar = "Confirmar",
  textoCargando = "Procesando...",
  cargando = false,
  error = "",
  onConfirmar,
  onCancelar,
}) {
  useEffect(() => {
    if (!abierto) return;

    function cerrarConEscape(evento) {
      if (evento.key === "Escape" && !cargando) onCancelar();
    }

    document.addEventListener("keydown", cerrarConEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", cerrarConEscape);
      document.body.style.overflow = "";
    };
  }, [abierto, cargando, onCancelar]);

  if (!abierto) return null;

  return (
    <div className="modal__fondo" onClick={() => !cargando && onCancelar()}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-titulo"
        onClick={(evento) => evento.stopPropagation()}
      >
        <div className="modal__franja" />
        <div className="modal__contenido">
          <h2 id="modal-titulo">{titulo}</h2>
          <p className="modal__mensaje">{mensaje}</p>

          {error && <p className="mensaje-error">{error}</p>}

          <div className="modal__acciones">
            <button
              type="button"
              className="modal__cancelar"
              onClick={onCancelar}
              disabled={cargando}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="modal__confirmar"
              onClick={onConfirmar}
              disabled={cargando}
              autoFocus
            >
              {cargando ? textoCargando : textoConfirmar}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalConfirmacion;
