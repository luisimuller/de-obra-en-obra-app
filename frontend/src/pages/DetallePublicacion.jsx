import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import apiFetch, { API_URL } from "../services/api";
import { iconoPorCategoria } from "../components/Iconos";
import "./DetallePublicacion.css";

const urlFoto = (url) => (url.startsWith("http") ? url : `${API_URL}${url}`);

function normalizarTelefonoAR(telefono) {
  if (!telefono) return null;
  let numero = telefono.replace(/\D/g, "");
  if (numero.startsWith("549")) return numero;
  if (numero.startsWith("54")) numero = numero.slice(2);
  if (numero.startsWith("0")) numero = numero.slice(1);
  numero = numero.replace(/^(\d{2,4})15(\d{6,8})$/, "$1$2");
  return `549${numero}`;
}

function DetallePublicacion() {
  const { id } = useParams();
  const [publicacion, setPublicacion] = useState(null);
  const [fotoActiva, setFotoActiva] = useState(0);
  const [error, setError] = useState("");
  const [usuarioId, setUsuarioId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    async function cargarPublicacion() {
      try {
        const datos = await apiFetch(`/publicaciones/${id}`);
        setPublicacion(datos);
      } catch (err) {
        setError(err.message);
      }
    }

    cargarPublicacion();

    apiFetch("/usuarios/me")
      .then((usuario) => setUsuarioId(usuario.id))
      .catch(() => {});
  }, [id]);

  async function eliminarPublicacion() {
    const confirmado = window.confirm(
      "¿Seguro que querés eliminar esta publicación? No se puede deshacer.",
    );
    if (!confirmado) return;

    try {
      await apiFetch(`/publicaciones/${id}`, { method: "DELETE" });
      navigate("/publicaciones");
    } catch (err) {
      alert(err.message);
    }
  }

  if (error) {
    return (
      <div className="detalle">
        <p className="mensaje-error">{error}</p>
        <Link to="/publicaciones">Volver al tablón</Link>
      </div>
    );
  }

  if (!publicacion) {
    return <div className="detalle">Cargando...</div>;
  }

  const mensajeWhatsapp = encodeURIComponent(
    `Hola! Te escribo por "${publicacion.titulo}" que publicaste en De Obra en Obra.`,
  );

  const telefonoVendedor = normalizarTelefonoAR(publicacion.vendedor.telefono);

  return (
    <div className="detalle">
      <Link to="/publicaciones" className="detalle__volver">
        ← Volver al tablón
      </Link>

      <div className="detalle__tarjeta">
        <div className="detalle__galeria">
          {publicacion.fotos.length > 0 ? (
            <>
              <img
                key={fotoActiva}
                className="detalle__foto-principal"
                src={urlFoto(publicacion.fotos[fotoActiva].url)}
                alt={publicacion.titulo}
              />
              {publicacion.fotos.length > 1 && (
                <div className="detalle__miniaturas">
                  {publicacion.fotos.map((foto, indice) => (
                    <img
                      key={foto.id}
                      src={urlFoto(foto.url)}
                      alt=""
                      className={indice === fotoActiva ? "activa" : ""}
                      onClick={() => setFotoActiva(indice)}
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="detalle__sin-foto">
              {iconoPorCategoria(publicacion.categoria.nombre)}
              <p>Sin fotos</p>
            </div>
          )}
        </div>

        <div className="detalle__info">
          <span className="detalle__categoria">
            {publicacion.categoria.nombre}
          </span>
          <h1>{publicacion.titulo}</h1>
          <p className="detalle__precio">
            ${publicacion.precio.toLocaleString("es-AR")}
          </p>

          <div className="detalle__datos">
            <div className="detalle__dato">
              <span className="detalle__dato-etiqueta">Cantidad</span>
              <span className="detalle__dato-valor">
                {publicacion.cantidad}
                {publicacion.unidad ? ` ${publicacion.unidad}` : ""}
              </span>
            </div>
            <div className="detalle__dato">
              <span className="detalle__dato-etiqueta">Publica</span>
              <span className="detalle__dato-valor">
                {publicacion.vendedor.nombre}
              </span>
            </div>
          </div>

          {telefonoVendedor ? (
            <a
              className="detalle__contactar"
              href={`https://wa.me/${telefonoVendedor}?text=${mensajeWhatsapp}`}
              target="_blank"
              rel="noreferrer"
            >
              Contactar por WhatsApp
            </a>
          ) : (
            <p className="detalle__sin-telefono">
              Este vendedor no cargó un teléfono de contacto.
            </p>
          )}

          {usuarioId === publicacion.vendedor.id && (
            <div className="detalle__duenio">
              <Link
                to={`/publicaciones/${publicacion.id}/editar`}
                className="detalle__editar"
              >
                Modificar
              </Link>
              <button
                className="detalle__eliminar"
                onClick={eliminarPublicacion}
              >
                Eliminar
              </button>
            </div>
          )}

          <div className="detalle__seccion">
            <h2>Descripción</h2>
            <p className="detalle__descripcion">{publicacion.descripcion}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DetallePublicacion;
