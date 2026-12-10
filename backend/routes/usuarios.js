const express = require("express");
const router = express.Router();
const prisma = require("../prisma-client");
const bcrypt = require("bcryptjs");

const verificarToken = require("../middleware/auth");

const camposPublicos = {
  id: true,
  nombre: true,
  correo: true,
  telefono: true,
  creadoEn: true,
};

router.get("/me", verificarToken, async (req, res) => {
  try {
    const usuario = await prisma.usuario.findUnique({
      where: { id: req.usuario.id },
      select: camposPublicos,
    });
    if (!usuario) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }
    res.json(usuario);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener tus datos" });
  }
});

router.patch("/me", verificarToken, async (req, res) => {
  try {
    const { nombre, telefono } = req.body;
    if (!nombre || !nombre.trim()) {
      return res.status(400).json({ error: "El nombre no puede quedar vacío" });
    }
    const actualizado = await prisma.usuario.update({
      where: { id: req.usuario.id },
      data: { nombre: nombre.trim(), telefono: telefono || null },
      select: camposPublicos,
    });
    res.json(actualizado);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al actualizar tus datos" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { nombre, correo, passwordHash, telefono, rol } = req.body;

    if (!nombre || !correo || !passwordHash) {
      return res
        .status(400)
        .json({ error: "Nombre, correo y contraseña son obligatorios" });
    }

    const hashEncriptado = await bcrypt.hash(passwordHash, 10);

    const nuevoUsuario = await prisma.usuario.create({
      data: {
        nombre,
        correo: correo.trim().toLowerCase(),
        passwordHash: hashEncriptado,
        telefono: telefono || null,
        rol: rol || "comprador",
      },
      select: {
        id: true,
        nombre: true,
        correo: true,
        telefono: true,
        rol: true,
      },
    });

    res.status(201).json(nuevoUsuario);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al crear el usuario" });
  }
});

module.exports = router;


