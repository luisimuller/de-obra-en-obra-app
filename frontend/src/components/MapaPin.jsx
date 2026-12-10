import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./mapaIconos";

// Mueve el mapa cuando cambia el punto de partida.
function CentrarMapa({ centro, zoom }) {
  const mapa = useMap();
  useEffect(() => {
    mapa.setView(centro, zoom);
  }, [mapa, centro, zoom]);
  return null;
}

// Tocar el mapa mueve el pin a ese lugar.
function ClickEnMapa({ onClick }) {
  useMapEvents({
    click: (evento) => onClick([evento.latlng.lat, evento.latlng.lng]),
  });
  return null;
}

// Mapa con un pin que se puede arrastrar o mover tocando el mapa.
// Se usa al publicar y en el filtro del tablón.
function MapaPin({ centro, zoom = 16, pin, onMover, className }) {
  return (
    <MapContainer center={centro} zoom={zoom} className={className}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <CentrarMapa centro={centro} zoom={zoom} />
      <ClickEnMapa onClick={onMover} />
      <Marker
        position={pin}
        draggable
        eventHandlers={{
          dragend: (evento) => {
            const { lat, lng } = evento.target.getLatLng();
            onMover([lat, lng]);
          },
        }}
      />
    </MapContainer>
  );
}

export default MapaPin;