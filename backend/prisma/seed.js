// Carga datos iniciales: categorías, un usuario demo y publicaciones de ejemplo.
// Se puede correr muchas veces sin duplicar nada.
const bcrypt = require("bcryptjs");
const prisma = require("../prisma-client");

const CATEGORIAS = [
  "Ladrillos y mampostería",
  "Aberturas",
  "Pisos y revestimientos",
  "Instalaciones",
  "Maderas",
  "Hierros y estructuras",
  "Pinturas y selladores",
  "Herramientas y equipos",
  "Otros",
];

const USUARIO_DEMO = {
  nombre: "Usuario Demo",
  correo: "demo@deobraenobra.com",
  password: "demo1234",
  telefono: "5493420000000",
};

const PUBLICACIONES = [
  { categoria: "Ladrillos y mampostería", titulo: "Ladrillos huecos 12x18x33", descripcion: "Sobraron de una ampliación. Están en pallet, sin uso.", cantidad: 180, unidad: "unidades", precio: 90000, latitud: -31.6333, longitud: -60.7 },
  { categoria: "Pisos y revestimientos", titulo: "Porcelanato gris 60x60", descripcion: "Quedaron 4 cajas cerradas, mismo lote.", cantidad: 6, unidad: "m²", precio: 72000, latitud: -31.6619, longitud: -60.7653 },
  { categoria: "Maderas", titulo: "Machimbre de pino 1/2\"", descripcion: "Tablas de 3 m, algunas con detalles mínimos.", cantidad: 25, unidad: "tablas", precio: 50000, latitud: -31.6107, longitud: -60.6973 },
  { categoria: "Hierros y estructuras", titulo: "Hierro del 8 (barras de 12 m)", descripcion: "Barras nuevas que no se usaron en la losa.", cantidad: 10, unidad: "barras", precio: 85000, latitud: -31.6455, longitud: -60.7121 },
  { categoria: "Aberturas", titulo: "Ventana de aluminio 1,50 x 1,10", descripcion: "Con vidrio, se cambió el proyecto y quedó sin colocar.", cantidad: 1, unidad: "unidad", precio: 150000, latitud: -31.6, longitud: -60.72 },
  { categoria: "Pinturas y selladores", titulo: "Látex interior blanco 20 L", descripcion: "Balde cerrado, vence en un año.", cantidad: 1, unidad: "balde", precio: 45000, latitud: -31.668, longitud: -60.75 },
];

async function main() {
  // 1. Categorías: upsert = "creala si no existe, si existe no hagas nada"
  for (const nombre of CATEGORIAS) {
    await prisma.categoria.upsert({ where: { nombre }, update: {}, create: { nombre } });
  }
  console.log(`Categorías listas (${CATEGORIAS.length}).`);

  // 2. Si el usuario demo ya existe, el seed ya se corrió antes: no duplicamos publicaciones
  const demoExistente = await prisma.usuario.findUnique({ where: { correo: USUARIO_DEMO.correo } });
  if (demoExistente) {
    console.log("El usuario demo ya existe: no se cargan publicaciones de nuevo.");
    return;
  }

  const demo = await prisma.usuario.create({
    data: {
      nombre: USUARIO_DEMO.nombre,
      correo: USUARIO_DEMO.correo,
      passwordHash: await bcrypt.hash(USUARIO_DEMO.password, 10),
      telefono: USUARIO_DEMO.telefono,
    },
  });

  // 3. Publicaciones de ejemplo a nombre del usuario demo
  for (const p of PUBLICACIONES) {
    const categoria = await prisma.categoria.findUnique({ where: { nombre: p.categoria } });
    await prisma.publicacion.create({
      data: {
        vendedorId: demo.id,
        categoriaId: categoria.id,
        titulo: p.titulo,
        descripcion: p.descripcion,
        cantidad: p.cantidad,
        unidad: p.unidad,
        precio: p.precio,
        latitud: p.latitud,
        longitud: p.longitud,
        fechaVencimiento: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      },
    });
  }
  console.log(`Publicaciones de ejemplo creadas (${PUBLICACIONES.length}).`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());