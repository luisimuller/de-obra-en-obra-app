async function geocodificarDireccion(direccionTexto) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=ar&q=${encodeURIComponent(direccionTexto)}`;
  const respuesta = await fetch(url);
  const datos = await respuesta.json();

  if (datos.length === 0) {
    throw new Error("No pudimos encontrar esa dirección. Probá escribirla distinto (con localidad y provincia).");
  }

  return {
    latitud: datos[0].lat,
    longitud: datos[0].lon,
    direccionEncontrada: datos[0].display_name,
  };
}

export default geocodificarDireccion;