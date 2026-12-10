const express = require("express");
const router = express.Router();
const prisma = require("../prisma-client");
const { ocultarUbicacionExacta } = require("../utils/privacidad");
const verificarToken = require("../middleware/auth");

router.use(verificarToken);

router.post("/", async (req, res) => {
  try {
    const {
      categoriaId,
      palabrasClave,
      latitud,
      longitud,
      radioKm,
      precioMaximo,
    } = req.body;
    if (!categoriaId || !latitud || !longitud || !radioKm) {
      return res
        .status(400)
        .json({
          error: "categoriaId, latitud, longitud y radioKm son obligatorios",
        });
    }
    const busqueda = await prisma.busquedaGuardada.create({
      data: {
        compradorId: req.usuario.id,
        categoriaId: Number(categoriaId),
        palabrasClave: palabrasClave || null,
        latitud: Number(latitud),
        longitud: Number(longitud),
        radioKm: Number(radioKm),
        precioMaximo: precioMaximo ? Number(precioMaximo) : null,
      },
    });
    res.status(201).json(busqueda);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al guardar la búsqueda" });
  }
});

router.get("/", async (req, res) => {
  try {
    const busquedas = await prisma.busquedaGuardada.findMany({
      where: { compradorId: req.usuario.id, activa: true },
      include: { categoria: true },
      orderBy: { creadoEn: "desc" },
    });
    res.json(busquedas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener las búsquedas" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const busqueda = await prisma.busquedaGuardada.findUnique({
      where: { id },
    });
    if (!busqueda || busqueda.compradorId !== req.usuario.id) {
      return res.status(404).json({ error: "Búsqueda no encontrada" });
    }
    await prisma.busquedaGuardada.update({
      where: { id },
      data: { activa: false },
    });
    res.json({ mensaje: "Búsqueda desactivada" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al eliminar la búsqueda" });
  }
});

router.get("/alertas", async (req, res) => {
  try {
    const alertas = await prisma.alerta.findMany({
      where: {
        busqueda: { compradorId: req.usuario.id },
        publicacion: { estado: "activa" },
      },
      include: { publicacion: { include: { categoria: true, fotos: true } } },
      orderBy: { creadoEn: "desc" },
    });
    res.json(
      alertas.map((alerta) => ({
        ...alerta,
        publicacion: ocultarUbicacionExacta(alerta.publicacion),
      })),
    );
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener las alertas" });
  }
});

router.patch("/alertas/:id/leida", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const alerta = await prisma.alerta.findUnique({
      where: { id },
      include: { busqueda: true },
    });
    if (!alerta || alerta.busqueda.compradorId !== req.usuario.id) {
      return res.status(404).json({ error: "Alerta no encontrada" });
    }
    const actualizada = await prisma.alerta.update({
      where: { id },
      data: { leida: true },
    });
    res.json(actualizada);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al marcar la alerta" });
  }
});

module.exports = router;
