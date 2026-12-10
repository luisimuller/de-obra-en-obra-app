// Para cuidar la privacidad de quien publica, nunca devolvemos la ubicación exacta.
// Cada publicación se corre entre 100 y 250 metros en una dirección que depende de su id:
// así el punto es siempre el mismo (no "salta" cada vez que se recarga),
// pero no coincide con la casa de nadie. En el mapa se dibuja una zona de 400 m
// alrededor de ese punto, que siempre incluye la ubicación real.

const METROS_POR_GRADO_LATITUD = 111320;

function ubicacionAproximada(id, latitud, longitud) {
  const angulo = ((id * 137.508) % 360) * (Math.PI / 180);
  const distanciaMetros = 100 + ((id * 97) % 151);

  const deltaLat =
    (distanciaMetros * Math.cos(angulo)) / METROS_POR_GRADO_LATITUD;
  const deltaLng =
    (distanciaMetros * Math.sin(angulo)) /
    (METROS_POR_GRADO_LATITUD * Math.cos((latitud * Math.PI) / 180));

  return {
    latitud: Math.round((latitud + deltaLat) * 100000) / 100000,
    longitud: Math.round((longitud + deltaLng) * 100000) / 100000,
  };
}

function ocultarUbicacionExacta(publicacion) {
  if (!publicacion) return publicacion;
  return {
    ...publicacion,
    ...ubicacionAproximada(
      publicacion.id,
      publicacion.latitud,
      publicacion.longitud,
    ),
    ubicacionAproximada: true,
  };
}

module.exports = { ocultarUbicacionExacta };
