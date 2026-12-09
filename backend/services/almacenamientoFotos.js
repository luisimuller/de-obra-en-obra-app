const fs = require("fs/promises");
const path = require("path");
const cloudinary = require("cloudinary").v2;

// Si hay CLOUDINARY_URL en el .env, las fotos van a Cloudinary.
// Si no, se guardan en la carpeta uploads/ como antes.
const usarCloudinary = Boolean(process.env.CLOUDINARY_URL);

function subirACloudinary(archivo) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "de-obra-en-obra" },
      (error, resultado) => (error ? reject(error) : resolve(resultado.secure_url))
    );
    stream.end(archivo.buffer);
  });
}

async function guardarEnDisco(archivo) {
  const nombreUnico =
    Date.now() + "-" + Math.round(Math.random() * 1e9) + path.extname(archivo.originalname);
  await fs.writeFile(path.join(__dirname, "..", "uploads", nombreUnico), archivo.buffer);
  return `/uploads/${nombreUnico}`;
}

// Devuelve la URL que se guarda en la base de datos
async function guardarFoto(archivo) {
  return usarCloudinary ? subirACloudinary(archivo) : guardarEnDisco(archivo);
}

module.exports = { guardarFoto };