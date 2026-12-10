import { useEffect, useState } from "react";
import { iconoPorCategoria } from "../components/Iconos";
import "./Publicaciones.css";
import { Link } from "react-router-dom";
import apiFetch, { API_URL } from "../services/api";

const urlFoto = (url) => (url.startsWith("http") ? url : `${API_URL}${url}`);

function Publicaciones() {
  const [publicaciones, setPublicaciones] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargarPublicaciones() {
      try {
        const datos = await apiFetch("/publicaciones");
        setPublicaciones(datos);
      } catch (err) {
        setError(err.message);
      }
    }

    cargarPublicaciones();
  }, []);

  return (
    <div className="tablon">
      <header className="tablon__header">
        <div>
          <span className="tablon__eyebrow">N.° 02 — Tablón</span>
          <h1>Materiales disponibles</h1>
        </div>
      </header>
      {error && <p className="mensaje-error">{error}</p>}

      {!error && publicaciones.length === 0 && (
        <p className="tablon__vacio">Todavía no hay publicaciones cargadas.</p>
      )}

      <ul className="tablon__grilla">
        {publicaciones.map((publicacion) => (
          <li key={publicacion.id}>
            <Link to={`/publicaciones/${publicacion.id}`} className="tarjeta">
              <div
                className={`tarjeta__imagen ${
                  publicacion.fotos.length === 0 ? "tarjeta__imagen--vacia" : ""
                }`}
              >
                {publicacion.fotos.length > 0 ? (
                  <img
                    src={urlFoto(publicacion.fotos[0].url)}
                    alt={publicacion.titulo}
                  />
                ) : (
                  iconoPorCategoria(publicacion.categoria.nombre)
                )}
                <span className="tarjeta__categoria">
                  {publicacion.categoria.nombre}
                </span>
                <span className="tarjeta__cantidad">
                  {publicacion.cantidad}
                  {publicacion.unidad ? ` ${publicacion.unidad}` : ""}
                </span>
              </div>
              <div className="tarjeta__cuerpo">
                <span className="tarjeta__precio">
                  ${publicacion.precio.toLocaleString("es-AR")}
                </span>
                <h2 className="tarjeta__titulo">{publicacion.titulo}</h2>
                <div className="tarjeta__pie">
                  <span>{publicacion.vendedor.nombre}</span>
                  <span className="tarjeta__ver">Ver →</span>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Publicaciones;
