async function geocodificarDireccion(direccionTexto) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(direccionTexto)}`;
  const respuesta = await fetch(url);
  const datos = await respuesta.json();

  if (datos.length === 0) {
    throw new Error("No pudimos encontrar esa dirección. Probá escribirla distinto (con localidad y provincia).");
  }

  return { latitud: datos[0].lat, longitud: datos[0].lon };
}

export default geocodificarDireccion;