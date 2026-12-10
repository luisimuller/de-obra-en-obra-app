import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapContainer, TileLayer, Circle, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "../components/mapaIconos";
import apiFetch from "../services/api";
import "./Mapa.css";

const CENTRO_SANTA_FE = [-31.6333, -60.7];
// Para cuidar la privacidad, cada publicación se muestra como una zona y no como un punto exacto.
const RADIO_ZONA_METROS = 400;

function Mapa() {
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
    <div className="mapa-pantalla">
      <header className="mapa-pantalla__header">
        <div>
          <h1>Materiales cerca tuyo</h1>
          <p className="mapa-pantalla__cantidad">
            {publicaciones.length}{" "}
            {publicaciones.length === 1
              ? "material publicado"
              : "materiales publicados"}
          </p>
        </div>
        <p className="mapa-pantalla__nota">
          Cada círculo es una zona aproximada. La dirección exacta se coordina
          por WhatsApp con quien publica.
        </p>
      </header>

      {error && <p className="mensaje-error">{error}</p>}

      <div className="mapa-pantalla__caja">
        <MapContainer
          center={CENTRO_SANTA_FE}
          zoom={12}
          className="mapa-pantalla__mapa"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {publicaciones.map((publicacion) => (
            <Circle
              key={publicacion.id}
              center={[publicacion.latitud, publicacion.longitud]}
              radius={RADIO_ZONA_METROS}
              pathOptions={{
                color: "#d2540e",
                weight: 2,
                fillColor: "#d2540e",
                fillOpacity: 0.2,
              }}
            >
              <Popup>
                <div className="mapa-popup">
                  <span className="mapa-popup__categoria">
                    {publicacion.categoria.nombre}
                  </span>
                  <strong className="mapa-popup__titulo">
                    {publicacion.titulo}
                  </strong>
                  <span className="mapa-popup__precio">
                    ${publicacion.precio.toLocaleString("es-AR")}
                  </span>
                  <Link
                    to={`/publicaciones/${publicacion.id}`}
                    className="mapa-popup__ver"
                  >
                    Ver publicación
                  </Link>
                </div>
              </Popup>
            </Circle>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}

export default Mapa;
