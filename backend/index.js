const express = require("express");
const cors = require("cors");
const prisma = require("./prisma-client");
const usuariosRouter = require("./routes/usuarios");
const categoriasRouter = require("./routes/categorias");
const publicacionesRouter = require("./routes/publicaciones");
const authRouter = require("./routes/auth");
const busquedasRouter = require("./routes/busquedas");
const app = express();
const PORT = process.env.PORT || 3000;

const origenesPermitidos = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(",").map((url) => url.trim())
  : true;

app.use(cors({ origin: origenesPermitidos }));

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ mensaje: "API de De Obra en Obra funcionando" });
});

app.use("/usuarios", usuariosRouter);
app.use("/categorias", categoriasRouter);
app.use("/publicaciones", publicacionesRouter);
app.use("/auth", authRouter);
app.use("/uploads", express.static("uploads"));
app.use("/busquedas", busquedasRouter);

app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});
