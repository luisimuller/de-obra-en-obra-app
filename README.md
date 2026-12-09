# De Obra en Obra

Marketplace geolocalizado de materiales sobrantes de obra. Quien terminó una construcción publica lo que le sobró (ladrillos, cerámicos, aberturas, hierros, etc.) y quien lo necesita lo encuentra en un mapa, cerca de su casa. Además, puede guardar búsquedas y recibir **alertas automáticas** cuando alguien publica algo que coincide.

**🔗 Demo online:** https://de-obra-en-obra.vercel.app

> **Usuario de prueba:** `demo@deobraenobra.com` / `demo1234`
>
> El backend está en el plan gratuito de Render: si nadie lo usó en los últimos 15 minutos, el primer ingreso puede tardar hasta un minuto en responder.

---

## Capturas

| Tablón de avisos | Mapa |
|---|---|
| ![Tablón](docs/capturas/tablon.png) | ![Mapa](docs/capturas/mapa.png) |

| Detalle de publicación | Búsquedas y alertas |
|---|---|
| ![Detalle](docs/capturas/detalle.png) | ![Búsquedas](docs/capturas/busquedas.png) |

---

## Funcionalidades

- **Registro e inicio de sesión** con contraseñas hasheadas (bcrypt) y autenticación con JWT.
- **Publicar materiales** con categoría, cantidad, precio y hasta 5 fotos.
- **Verificación de dirección:** la dirección se convierte en coordenadas (OpenStreetMap / Nominatim) y la app muestra qué lugar encontró antes de publicar, para evitar ubicaciones erróneas.
- **Mapa interactivo** (Leaflet) con todas las publicaciones.
- **Búsquedas guardadas y alertas automáticas:** cada usuario define qué busca (categoría, palabras clave, zona, radio en km y precio máximo). Cuando alguien publica algo que coincide, se genera una alerta y aparece un contador de alertas sin leer en el tablón.
- **Contacto por WhatsApp** con el vendedor, con el teléfono normalizado a formato internacional.
- **Perfil de usuario** para editar nombre y teléfono.
- **Autorización por recurso:** solo el dueño de una publicación puede subirle fotos.

---

## Stack

**Frontend:** React, Vite, React Router, Leaflet / React-Leaflet, PWA (vite-plugin-pwa)

**Backend:** Node.js, Express, Prisma ORM, PostgreSQL, JWT, bcryptjs, Multer, Cloudinary

**Infraestructura:**

| Parte | Servicio |
|---|---|
| Frontend | Vercel |
| Backend (API) | Render |
| Base de datos | PostgreSQL en Neon |
| Fotos | Cloudinary |

```
Navegador ──► Vercel (React)  ──►  Render (Express API)  ──►  Neon (PostgreSQL)
                                          │
                                          └──►  Cloudinary (fotos)
```

---

## Cómo funciona el matching de alertas

Cuando se crea una publicación, el backend busca las búsquedas guardadas que podrían coincidir, en dos etapas:

1. **Filtro en la base de datos (Prisma):** búsquedas activas de la misma categoría, de otros usuarios, y cuyo precio máximo no se supere.
2. **Filtro en JavaScript:** sobre esas candidatas, calcula la distancia real entre la publicación y la zona de cada búsqueda con la **fórmula de Haversine** y verifica las palabras clave (sin distinguir mayúsculas ni acentos).

Por cada coincidencia se crea una alerta para el usuario que guardó la búsqueda.

Código: `backend/services/matching.js` y `backend/utils/distancia.js`.

---

## Cómo levantar el proyecto en local

### Requisitos

- Node.js 20 o superior
- Una base de datos PostgreSQL. La forma más simple es crear una gratis en [Neon](https://neon.tech).
- (Opcional) Una cuenta de [Cloudinary](https://cloudinary.com). Si no la configurás, las fotos se guardan en la carpeta `backend/uploads`.

### Backend

```bash
cd backend
npm install
```

Crear el archivo `backend/.env`:

```env
DATABASE_URL="postgresql://usuario:contraseña@host/base?sslmode=require"
JWT_SECRET="una-clave-larga-y-aleatoria"
# Opcional: si no está, las fotos se guardan en disco
CLOUDINARY_URL="cloudinary://api_key:api_secret@cloud_name"
```

Crear las tablas, cargar los datos de ejemplo y levantar el servidor:

```bash
npx prisma migrate deploy
npx prisma generate
npm run seed
npm start
```

La API queda en `http://localhost:3000`.

> El seed carga las categorías, el usuario demo y publicaciones de ejemplo. Se puede correr varias veces sin duplicar datos.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

La app queda en `http://localhost:5173`. Por defecto se conecta a `http://localhost:3000`; para usar otra API, crear `frontend/.env` con:

```env
VITE_API_URL="https://tu-api.com"
```

---

## Variables de entorno

| Variable | Dónde | Para qué |
|---|---|---|
| `DATABASE_URL` | Backend | Conexión a PostgreSQL |
| `JWT_SECRET` | Backend | Firma de los tokens de sesión |
| `CLOUDINARY_URL` | Backend | Subida de fotos (opcional en local) |
| `FRONTEND_URL` | Backend | Origen permitido por CORS en producción |
| `PORT` | Backend | Puerto del servidor (lo asigna Render) |
| `VITE_API_URL` | Frontend | URL de la API |

---

## API

| Método | Ruta | Descripción | Requiere login |
|---|---|---|---|
| POST | `/usuarios` | Registro | No |
| POST | `/auth/login` | Inicio de sesión (devuelve JWT) | No |
| GET / PATCH | `/usuarios/me` | Ver y editar el perfil | Sí |
| GET | `/categorias` | Listar categorías | No |
| POST | `/categorias` | Crear categoría | No |
| GET | `/publicaciones` | Listar publicaciones | No |
| GET | `/publicaciones/:id` | Detalle de una publicación | No |
| POST | `/publicaciones` | Crear publicación (genera alertas) | Sí |
| POST | `/publicaciones/:id/fotos` | Subir fotos (solo el dueño) | Sí |
| GET / POST | `/busquedas` | Listar y crear búsquedas guardadas | Sí |
| DELETE | `/busquedas/:id` | Eliminar búsqueda | Sí |
| GET | `/busquedas/alertas` | Ver alertas | Sí |
| PATCH | `/busquedas/alertas/:id/leida` | Marcar alerta como leída | Sí |

En `backend/postman` hay una colección de Postman para probar los endpoints.

---

## Autora

**Luisina Müller** — Desarrolladora Full Stack Junior

- GitHub: [luisimuller](https://github.com/luisimuller)
- Portfolio: [luisina-muller.vercel.app](https://luisina-muller.vercel.app)