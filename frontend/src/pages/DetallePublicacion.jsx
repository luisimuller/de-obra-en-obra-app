import { useCallback, useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import apiFetch, { API_URL } from "../services/api";
import { iconoPorCategoria } from "../components/Iconos";
import ModalConfirmacion from "../components/ModalConfirmacion";
import { MapContainer, TileLayer, Circle } from "react-leaflet";
import "leaflet/dist/leaflet.css";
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

function iniciales(nombre) {
  return nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join("");
}

function fechaPublicacion(fecha) {
  return new Date(fecha).toLocaleDateString("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function DetallePublicacion() {
  const { id } = useParams();
  const [publicacion, setPublicacion] = useState(null);
  const [fotoActiva, setFotoActiva] = useState(0);
  const [error, setError] = useState("");
  const [usuarioId, setUsuarioId] = useState(null);
  const [confirmandoEliminar, setConfirmandoEliminar] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState("");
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
    setErrorEliminar("");
    setEliminando(true);

    try {
      await apiFetch(`/publicaciones/${id}`, { method: "DELETE" });
      navigate("/publicaciones");
    } catch (err) {
      setErrorEliminar(err.message);
      setEliminando(false);
    }
  }

  const cerrarModal = useCallback(() => {
    setConfirmandoEliminar(false);
    setErrorEliminar("");
  }, []);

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
    `Hola! Te escribo por "${publicacion.titulo}" que publicaste en De Obra en Obra. ¿Sigue disponible? ¿Por dónde lo puedo retirar?`,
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
          <section className="detalle__tarjeta-info">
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
                <span className="detalle__dato-etiqueta">Publicado</span>
                <span className="detalle__dato-valor">
                  {fechaPublicacion(publicacion.creadoEn)}
                </span>
              </div>
            </div>

            <div className="detalle__vendedor">
              <span className="detalle__avatar" aria-hidden="true">
                {iniciales(publicacion.vendedor.nombre)}
              </span>
              <div>
                <span className="detalle__dato-etiqueta">Publica</span>
                <span className="detalle__vendedor-nombre">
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
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M21 12a8 8 0 0 1-11.8 7L3 21l2-6.2A8 8 0 1 1 21 12Z" />
                </svg>
                Contactar por WhatsApp
              </a>
            ) : (
              <p className="detalle__sin-telefono">
                Este vendedor no cargó un teléfono de contacto.
              </p>
            )}

            <p className="detalle__zona">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="4" y="10" width="16" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>
              La dirección exacta se coordina por WhatsApp. En el mapa mostramos
              solo una zona aproximada.
            </p>
          </section>

          {publicacion.descripcion && (
            <section className="detalle__seccion">
              <h2>Descripción</h2>
              <p className="detalle__descripcion">{publicacion.descripcion}</p>
            </section>
          )}

          <section className="detalle__seccion">
            <h2>Zona aproximada</h2>
            <MapContainer
              center={[publicacion.latitud, publicacion.longitud]}
              zoom={14}
              scrollWheelZoom={false}
              className="detalle__mapa"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Circle
                center={[publicacion.latitud, publicacion.longitud]}
                radius={400}
                pathOptions={{
                  color: "#ea580c",
                  weight: 2,
                  fillColor: "#ea580c",
                  fillOpacity: 0.18,
                }}
              />
            </MapContainer>
          </section>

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
                onClick={() => setConfirmandoEliminar(true)}
              >
                Eliminar
              </button>
            </div>
          )}
        </div>
      </div>

      <ModalConfirmacion
        abierto={confirmandoEliminar}
        titulo="¿Eliminar esta publicación?"
        mensaje={`"${publicacion.titulo}" va a dejar de aparecer en el tablón y en el mapa. Esta acción no se puede deshacer.`}
        textoConfirmar="Sí, eliminar"
        textoCargando="Eliminando..."
        cargando={eliminando}
        error={errorEliminar}
        onConfirmar={eliminarPublicacion}
        onCancelar={cerrarModal}
      />
    </div>
  );
}

export default DetallePublicacion;
