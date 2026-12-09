const express = require("express");
const router = express.Router();
const prisma = require("../prisma-client");
const verificarToken = require("../middleware/auth");
const multer = require("multer");
const { generarAlertas } = require("../services/matching");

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
    const publicaciones = await prisma.publicacion.findMany({
      include: {
        vendedor: { select: { id: true, nombre: true, telefono: true } },
        categoria: true,
        fotos: true,
      },
    });
    res.json(publicaciones);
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

    if (!publicacion) {
      return res.status(404).json({ error: "Publicación no encontrada" });
    }

    res.json(publicacion);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener la publicación" });
  }
});

module.exports = router;
