const prisma = require("../prisma-client");
const distanciaKm = require("../utils/distancia");

const normalizar = (texto) =>
  (texto || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function coincidenPalabras(palabrasClave, publicacion) {
  if (!palabrasClave) return true;
  const texto = normalizar(`${publicacion.titulo} ${publicacion.descripcion}`);
  return normalizar(palabrasClave)
    .split(/\s+/)
    .filter(Boolean)
    .every((palabra) => texto.includes(palabra));
}

async function generarAlertas(publicacion) {
  const candidatas = await prisma.busquedaGuardada.findMany({
    where: {
      activa: true,
      categoriaId: publicacion.categoriaId,
      compradorId: { not: publicacion.vendedorId },
      OR: [{ precioMaximo: null }, { precioMaximo: { gte: publicacion.precio } }],
    },
  });

  const coincidentes = candidatas.filter(
    (b) =>
      distanciaKm(b.latitud, b.longitud, publicacion.latitud, publicacion.longitud) <= b.radioKm &&
      coincidenPalabras(b.palabrasClave, publicacion)
  );

  if (coincidentes.length > 0) {
    await prisma.alerta.createMany({
      data: coincidentes.map((b) => ({ busquedaId: b.id, publicacionId: publicacion.id })),
    });
  }

  return coincidentes.length;
}

module.exports = { generarAlertas };