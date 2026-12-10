const express = require("express");
const router = express.Router();
const prisma = require("../prisma-client");
const verificarToken = require("../middleware/auth");
const multer = require("multer");
const { generarAlertas } = require("../services/matching");
const distanciaKm = require("../utils/distancia");
const { ocultarUbicacionExacta } = require("../utils/privacidad");

const { guardarFoto } = require("../services/almacenamientoFotos");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // máximo 5 MB por foto
  fileFilter: (req, file, cb) => cb(null, file.mimetype.startsWith("image/")),
});

router.post("/", verificarToken, async (req, res) => {
  try {
    const vendedorId = req.usuario.id;

    const {
      categoriaId,
      titulo,
      descripcion,
      cantidad,
      unidad,
      precio,
      latitud,
      longitud,
      fechaVencimiento,
    } = req.body;

    if (!categoriaId || !titulo || !precio || !latitud || !longitud) {
      return res.status(400).json({
        error:
          "categoriaId, titulo, precio, latitud y longitud son obligatorios",
      });
    }

    const nuevaPublicacion = await prisma.publicacion.create({
      data: {
        vendedorId: Number(vendedorId),
        categoriaId: Number(categoriaId),
        titulo,
        descripcion,
        cantidad: Number(cantidad),
        unidad,
        precio: Number(precio),
        latitud: Number(latitud),
        longitud: Number(longitud),
        fechaVencimiento: fechaVencimiento
          ? new Date(fechaVencimiento)
          : new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      },
    });
    try {
      await generarAlertas(nuevaPublicacion);
    } catch (errorAlertas) {
      console.error("Error al generar alertas:", errorAlertas);
    }
    res.status(201).json(nuevaPublicacion);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al crear la publicación" });
  }
});
router.post(
  "/:id/fotos",
  verificarToken,
  upload.array("fotos", 5),
  async (req, res) => {
    try {
      const publicacionId = Number(req.params.id);
      const publicacion = await prisma.publicacion.findUnique({
        where: { id: publicacionId },
      });
      if (!publicacion) {
        return res.status(404).json({ error: "Publicación no encontrada" });
      }
      if (publicacion.vendedorId !== req.usuario.id) {
        return res
          .status(403)
          .json({ error: "Solo podés subir fotos a tus publicaciones" });
      }

      const urls = await Promise.all(req.files.map(guardarFoto));

      const fotosCreadas = await Promise.all(
        urls.map((url, indice) =>
          prisma.publicacionFoto.create({
            data: { publicacionId, url, orden: indice },
          }),
        ),
      );

      res.status(201).json(fotosCreadas);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Error al subir las fotos" });
    }
  },
);

router.get("/", async (req, res) => {
  try {
    // Filtros opcionales: ?categoriaId=3&lat=-31.66&lng=-60.76&radioKm=10
    const { categoriaId, lat, lng, radioKm } = req.query;

    const where = { estado: "activa" };
    if (categoriaId) {
      where.categoriaId = Number(categoriaId);
    }

    let publicaciones = await prisma.publicacion.findMany({
      where,
      include: {
        vendedor: { select: { id: true, nombre: true, telefono: true } },
        categoria: true,
        fotos: true,
      },
      orderBy: { creadoEn: "desc" },
    });

    const latitud = Number(lat);
    const longitud = Number(lng);
    const hayUbicacion =
      lat !== undefined &&
      lng !== undefined &&
      Number.isFinite(latitud) &&
      Number.isFinite(longitud);

    if (hayUbicacion) {
      // Calculamos la distancia a cada publicación y ordenamos de la más cercana a la más lejana.
      publicaciones = publicaciones
        .map((publicacion) => ({
          ...publicacion,
          distanciaKm:
            Math.round(
              distanciaKm(
                latitud,
                longitud,
                publicacion.latitud,
                publicacion.longitud,
              ) * 10,
            ) / 10,
        }))
        .sort((a, b) => a.distanciaKm - b.distanciaKm);

      const radio = Number(radioKm);
      if (radioKm && Number.isFinite(radio) && radio > 0) {
        publicaciones = publicaciones.filter((p) => p.distanciaKm <= radio);
      }
    }

    // La distancia se calcula con la ubicación real, pero se devuelve la aproximada.
    res.json(publicaciones.map(ocultarUbicacionExacta));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener publicaciones" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    const publicacion = await prisma.publicacion.findUnique({
      where: { id },
      include: {
        vendedor: { select: { id: true, nombre: true, telefono: true } },
        categoria: true,
        fotos: true,
      },
    });

    if (!publicacion || publicacion.estado !== "activa") {
      return res.status(404).json({ error: "Publicación no encontrada" });
    }

    res.json(ocultarUbicacionExacta(publicacion));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener la publicación" });
  }
});

router.put("/:id", verificarToken, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const publicacion = await prisma.publicacion.findUnique({ where: { id } });

    if (!publicacion || publicacion.estado !== "activa") {
      return res.status(404).json({ error: "Publicación no encontrada" });
    }

    if (publicacion.vendedorId !== req.usuario.id) {
      return res
        .status(403)
        .json({ error: "Solo podés modificar tus propias publicaciones" });
    }

    const { categoriaId, titulo, descripcion, cantidad, unidad, precio } =
      req.body;

    if (!categoriaId || !titulo || !precio) {
      return res
        .status(400)
        .json({ error: "Categoría, título y precio son obligatorios" });
    }

    const actualizada = await prisma.publicacion.update({
      where: { id },
      data: {
        categoriaId: Number(categoriaId),
        titulo,
        descripcion,
        cantidad: Number(cantidad),
        unidad,
        precio: Number(precio),
      },
    });

    res.json(actualizada);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al modificar la publicación" });
  }
});

router.delete("/:id", verificarToken, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const publicacion = await prisma.publicacion.findUnique({ where: { id } });

    if (!publicacion || publicacion.estado === "eliminada") {
      return res.status(404).json({ error: "Publicación no encontrada" });
    }

    if (publicacion.vendedorId !== req.usuario.id) {
      return res
        .status(403)
        .json({ error: "Solo podés eliminar tus propias publicaciones" });
    }

    await prisma.publicacion.update({
      where: { id },
      data: { estado: "eliminada" },
    });

    res.json({ mensaje: "Publicación eliminada" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al eliminar la publicación" });
  }
});

module.exports = router;
