import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./mapaIconos";
import { buscarDireccionPorPartes } from "../services/geocodificar";
import "./SelectorUbicacion.css";

const PROVINCIAS = [
  "Buenos Aires",
  "Ciudad Autónoma de Buenos Aires",
  "Catamarca",
  "Chaco",
  "Chubut",
  "Córdoba",
  "Corrientes",
  "Entre Ríos",
  "Formosa",
  "Jujuy",
  "La Pampa",
  "La Rioja",
  "Mendoza",
  "Misiones",
  "Neuquén",
  "Río Negro",
  "Salta",
  "San Juan",
  "San Luis",
  "Santa Cruz",
  "Santa Fe",
  "Santiago del Estero",
  "Tierra del Fuego",
  "Tucumán",
];

// Mueve el mapa cuando cambia el punto elegido.
function CentrarMapa({ posicion }) {
  const mapa = useMap();
  useEffect(() => {
    mapa.setView(posicion, 17);
  }, [mapa, posicion]);
  return null;
}

// Permite tocar el mapa para mover el pin.
function ClickEnMapa({ onClick }) {
  useMapEvents({
    click: (evento) => onClick([evento.latlng.lat, evento.latlng.lng]),
  });
  return null;
}

function SelectorUbicacion({ onChange }) {
  const [calle, setCalle] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [provincia, setProvincia] = useState("Santa Fe");

  const [opciones, setOpciones] = useState([]);
  const [elegida, setElegida] = useState(null);
  const [pin, setPin] = useState(null);
  const [centro, setCentro] = useState(null);
  const [buscando, setBuscando] = useState(false);
  const [error, setError] = useState("");

  function reiniciar() {
    setOpciones([]);
    setElegida(null);
    setPin(null);
    setCentro(null);
    onChange(null);
  }

  async function buscar() {
    setError("");
    reiniciar();

    if (!calle.trim() || !ciudad.trim()) {
      setError("Completá la calle con la altura y la ciudad.");
      return;
    }

    setBuscando(true);
    try {
      const resultados = await buscarDireccionPorPartes({
        calle,
        ciudad,
        provincia,
      });
      if (resultados.length === 1) {
        elegir(resultados[0]);
      } else {
        setOpciones(resultados);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBuscando(false);
    }
  }

  function elegir(opcion) {
    const posicion = [opcion.latitud, opcion.longitud];
    setElegida(opcion);
    setOpciones([]);
    setPin(posicion);
    setCentro(posicion);
    onChange({ latitud: posicion[0], longitud: posicion[1] });
  }

  function moverPin(posicion) {
    setPin(posicion);
    onChange({ latitud: posicion[0], longitud: posicion[1] });
  }

  function alCambiar(setter) {
    return (evento) => {
      setter(evento.target.value);
      if (elegida || opciones.length > 0) reiniciar();
    };
  }

  return (
    <div className="selector-ubicacion">
      <p className="selector-ubicacion__ayuda">
        Escribí la calle y la altura como en un sobre, por ejemplo{" "}
        <strong>Derqui 1930</strong>. Sin “calle”, “N°” ni piso. Si es una
        avenida, poné “Av.” adelante.
      </p>

      <div className="selector-ubicacion__campos">
        <div className="campo">
          <label htmlFor="ubicacion-calle">Calle y altura</label>
          <input
            id="ubicacion-calle"
            type="text"
            value={calle}
            onChange={alCambiar(setCalle)}
            placeholder="Ej: Derqui 1930"
          />
        </div>
        <div className="campo">
          <label htmlFor="ubicacion-ciudad">Ciudad o localidad</label>
          <input
            id="ubicacion-ciudad"
            type="text"
            value={ciudad}
            onChange={alCambiar(setCiudad)}
            placeholder="Ej: Santo Tomé"
          />
        </div>
        <div className="campo">
          <label htmlFor="ubicacion-provincia">Provincia</label>
          <select
            id="ubicacion-provincia"
            value={provincia}
            onChange={alCambiar(setProvincia)}
          >
            {PROVINCIAS.map((nombre) => (
              <option key={nombre} value={nombre}>
                {nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        type="button"
        className="selector-ubicacion__buscar"
        onClick={buscar}
        disabled={buscando}
      >
        {buscando
          ? "Buscando..."
          : elegida
            ? "Buscar de nuevo"
            : "Ubicar en el mapa"}
      </button>

      {error && <p className="mensaje-error">{error}</p>}

      {opciones.length > 0 && (
        <div className="selector-ubicacion__opciones">
          <p>Encontramos {opciones.length} lugares. Elegí el correcto:</p>
          <ul>
            {opciones.map((opcion) => (
              <li key={opcion.id}>
                <button
                  type="button"
                  onClick={() => elegir(opcion)}
                  title={opcion.detalle}
                >
                  <span
                    className="selector-ubicacion__pin"
                    aria-hidden="true"
                  />
                  <span className="selector-ubicacion__textos">
                    <strong>{opcion.nombre}</strong>
                    <small>{opcion.detalle}</small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {pin && (
        <div className="selector-ubicacion__mapa-caja">
          <p
            className={`selector-ubicacion__aviso ${
              elegida?.exacta ? "" : "selector-ubicacion__aviso--revisar"
            }`}
          >
            {elegida?.soloCiudad
              ? "No encontramos la calle: el pin quedó en el centro de la ciudad. Arrastralo hasta tu ubicación o tocá el mapa donde corresponde."
              : elegida?.exacta
                ? "¿Quedó bien? Si no, arrastrá el pin o tocá el mapa donde corresponde."
                : "Encontramos la calle pero no la altura exacta. Arrastrá el pin hasta tu ubicación o tocá el mapa donde corresponde."}
          </p>

          <MapContainer
            center={centro}
            zoom={17}
            className="selector-ubicacion__mapa"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <CentrarMapa posicion={centro} />
            <ClickEnMapa onClick={moverPin} />
            <Marker
              position={pin}
              draggable
              eventHandlers={{
                dragend: (evento) => {
                  const { lat, lng } = evento.target.getLatLng();
                  moverPin([lat, lng]);
                },
              }}
            />
          </MapContainer>

          <p className="selector-ubicacion__privacidad">
            Tu dirección exacta no se muestra: los demás ven solo una zona
            aproximada de unos 400 metros. La dirección se coordina por
            WhatsApp.
          </p>
        </div>
      )}
    </div>
  );
}

export default SelectorUbicacion;
