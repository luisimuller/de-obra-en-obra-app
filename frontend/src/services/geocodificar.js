async function geocodificarDireccion(direccionTexto) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=ar&q=${encodeURIComponent(direccionTexto)}`;
  const respuesta = await fetch(url);
  const datos = await respuesta.json();

  if (datos.length === 0) {
    throw new Error(
      "No pudimos encontrar esa dirección. Probá escribirla distinto (con localidad y provincia).",
    );
  }

  return {
    latitud: datos[0].lat,
    longitud: datos[0].lon,
    direccionEncontrada: datos[0].display_name,
  };
}

export default geocodificarDireccion;
// Pasa a minúsculas y quita acentos, para comparar "Santa fe" con "Santa Fe" o "Cordoba" con "Córdoba".
function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

// Arma un nombre corto y legible a partir de los datos de la dirección.
function nombreCorto(resultado) {
  const a = resultado.address || {};
  const calle = [a.road, a.house_number].filter(Boolean).join(" ");
  const lugar = a.city || a.town || a.village || a.suburb || a.county;
  const partes = [calle || a.neighbourhood, lugar, a.state].filter(Boolean);
  return partes.length > 0
    ? partes.join(", ")
    : resultado.display_name.split(",").slice(0, 3).join(",");
}

// Devuelve hasta 5 lugares que coinciden con el texto, para que el usuario elija.
// Si no encuentra nada, prueba sin la altura y, por último, solo con la ciudad y la provincia.
export async function buscarDirecciones(direccionTexto) {
  const base =
    "https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&countrycodes=ar";

  const partes = direccionTexto
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  const sinAltura = direccionTexto
    .replace(/\d+/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s+,/g, ",")
    .trim();
  const soloCiudad = partes.length > 1 ? partes.slice(1).join(", ") : "";

  const intentos = [direccionTexto, sinAltura, soloCiudad].filter(
    (texto, indice, lista) => texto && lista.indexOf(texto) === indice,
  );

  for (let i = 0; i < intentos.length; i++) {
    const respuesta = await fetch(
      `${base}&q=${encodeURIComponent(intentos[i])}`,
    );
    const datos = await respuesta.json();

    if (datos.length > 0) {
      const esSoloCiudad = intentos[i] === soloCiudad;

      // Dejamos solo los resultados que contienen la ciudad y la provincia que escribieron
      // (por ejemplo "Esperanza" y "Santa Fe"), sin importar mayúsculas ni acentos.
      const lugares = partes.slice(1).map(normalizar);
      const coinciden = datos.filter((r) => {
        const texto = normalizar(r.display_name);
        return lugares.every((lugar) => texto.includes(lugar));
      });
      const resultados =
        lugares.length > 0 && coinciden.length > 0 ? coinciden : datos;

      return resultados.map((resultado) => ({
        id: resultado.place_id,
        latitud: Number(resultado.lat),
        longitud: Number(resultado.lon),
        nombre: nombreCorto(resultado),
        detalle: esSoloCiudad
          ? `No encontramos la calle. Centro de: ${resultado.display_name}`
          : resultado.display_name,
        exacta: !esSoloCiudad && Boolean(resultado.address?.house_number),
        soloCiudad: esSoloCiudad,
      }));
    }
  }

  throw new Error(
    "No encontramos esa dirección. Escribila así: calle y altura, ciudad, provincia. Por ejemplo: Derqui 1930, Santo Tomé, Santa Fe.",
  );
}

// Búsqueda por partes (calle y altura, ciudad, provincia): es más precisa que el texto libre.
// Si no encuentra la calle, prueba con el texto completo y, por último, solo con la ciudad.
export async function buscarDireccionPorPartes({ calle, ciudad, provincia }) {
  const base =
    "https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&countrycodes=ar";

  const intentos = [
    `${base}&street=${encodeURIComponent(calle)}&city=${encodeURIComponent(ciudad)}&state=${encodeURIComponent(provincia)}`,
    `${base}&q=${encodeURIComponent(`${calle}, ${ciudad}, ${provincia}`)}`,
    `${base}&q=${encodeURIComponent(`${calle.replace(/\d+/g, "").trim()}, ${ciudad}, ${provincia}`)}`,
    `${base}&city=${encodeURIComponent(ciudad)}&state=${encodeURIComponent(provincia)}`,
  ];

  for (let i = 0; i < intentos.length; i++) {
    const respuesta = await fetch(intentos[i]);
    const datos = await respuesta.json();

    if (datos.length > 0) {
      const soloCiudad = i === intentos.length - 1;
      return datos.map((resultado) => ({
        id: resultado.place_id,
        latitud: Number(resultado.lat),
        longitud: Number(resultado.lon),
        nombre: nombreCorto(resultado),
        detalle: resultado.display_name,
        // "exacta" = encontró la altura; si no, el pin cae en el medio de la calle o de la ciudad.
        exacta: !soloCiudad && Boolean(resultado.address?.house_number),
        soloCiudad,
      }));
    }
  }

  throw new Error(
    "No encontramos esa ubicación. Revisá cómo está escrita la ciudad y que la provincia sea la correcta.",
  );
}
