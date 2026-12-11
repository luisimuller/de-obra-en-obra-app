# De Obra en Obra

**Lo que sobra en una obra, falta en otra.**

Marketplace geolocalizado de materiales sobrantes de construcción. Quien terminó una obra publica lo que le sobró (ladrillos, cerámicos, aberturas, maderas, herramientas) y quien lo necesita lo encuentra cerca de su casa, filtrando por distancia y categoría. Además, puede guardar búsquedas y recibir **alertas automáticas** cuando alguien publica algo que coincide.

**🔗 Demo online:** [de-obra-en-obra.vercel.app](https://de-obra-en-obra.vercel.app)

> **Usuario de prueba:** `demo@deobraenobra.com` / `demo1234`
>
> El backend está en el plan gratuito de Render: si nadie lo usó en los últimos 15 minutos, el primer ingreso puede tardar hasta un minuto en responder.

---

## Capturas

| Tablón con filtros | Detalle de publicación |
| --- | --- |
| ![Tablón](docs/capturas/tablon.png) | ![Detalle](docs/capturas/detalle.png) |

| Publicar un material | Mapa con zonas aproximadas |
| --- | --- |
| ![Publicar](docs/capturas/publicar.png) | ![Mapa](docs/capturas/mapa.png) |

| Búsquedas y alertas | Ingresar |
| --- | --- |
| ![Búsquedas](docs/capturas/busquedas.png) | ![Ingresar](docs/capturas/ingresar.png) |

---

## Funcionalidades

### Para quien busca

- **Tablón con filtros por cercanía y categoría:** la ubicación se elige con el GPS del dispositivo o escribiendo una dirección. Las publicaciones se ordenan de la más cercana a la más lejana y cada tarjeta muestra a qué distancia está. Los filtros se recuerdan para la próxima visita.
- **Búsqueda de dirección con confirmación:** si la dirección es ambigua, la app muestra las opciones encontradas para elegir la correcta. Si no encuentra la altura exacta, abre un mapa para ubicar el punto arrastrando un pin.
- **Mapa** (Leaflet) con todas las publicaciones como zonas aproximadas.
- **Búsquedas guardadas y alertas automáticas:** cada usuario define qué busca (categoría, palabras clave, zona, radio en km y precio máximo). Cuando alguien publica algo que coincide, se genera una alerta y aparece un contador en la barra de navegación.
- **Contacto por WhatsApp** con quien publica, con el teléfono normalizado a formato internacional y un mensaje ya armado.

### Para quien publica

- **Publicación en 4 pasos:** qué es, cantidad y precio, fotos (hasta 5) y ubicación.
- **Ubicación precisa:** la dirección se carga por partes (calle y altura, ciudad, provincia) y se confirma en un mapa con un pin que se puede mover.
- **Modificar y eliminar** las publicaciones propias, con confirmación antes de eliminar.
- **Perfil** para editar nombre y celular.

### Seguridad y privacidad

- **Contraseñas hasheadas** con bcrypt y sesiones con JWT.
- **Autorización por recurso:** solo el dueño de una publicación puede modificarla, eliminarla o subirle fotos. El backend lo verifica en cada pedido, no solo la interfaz.
- **La dirección exacta nunca sale del servidor:** la API devuelve una ubicación desplazada entre 100 y 250 metros, y el mapa la muestra como una zona de 400 metros. La dirección se coordina por WhatsApp.
- **Correos sin distinción de mayúsculas:** se guardan y se buscan en minúsculas y sin espacios, para evitar errores al ingresar desde el celular.

---

## Decisiones técnicas

**Ubicación aproximada calculada en el servidor.** Si la ubicación se ocultara solo en la pantalla, cualquiera podría ver la dirección real mirando la respuesta de la API. Por eso el desplazamiento se aplica en el backend (`backend/utils/privacidad.js`). Depende del id de la publicación, así que el punto es siempre el mismo y no "salta" al recargar. Las distancias del filtro se calculan igual con la ubicación real, para que sean correctas.

**Borrado lógico.** Eliminar una publicación cambia su estado a `eliminada` en lugar de borrar la fila. Así no se rompen las fotos, alertas y conversaciones que dependen de ella, y queda registro de lo publicado.

**Búsqueda de direcciones con reintentos.** El geocodificador gratuito (OpenStreetMap / Nominatim) no siempre tiene las alturas cargadas en Argentina. Si no encuentra la dirección completa, la app reintenta sin la altura y después solo con la ciudad. En esos casos le pide a la persona que ubique el punto en el mapa, así la precisión final no depende del servicio externo.

---

## Cómo funciona el matching de alertas

Cuando se crea una publicación, el backend busca las búsquedas guardadas que podrían coincidir, en dos etapas:

1. **Filtro en la base de datos (Prisma):** búsquedas activas de la misma categoría, de otros usuarios y cuyo precio máximo no se supere.
2. **Filtro en JavaScript:** sobre esas candidatas, calcula la distancia real entre la publicación y la zona de cada búsqueda con la **fórmula de Haversine** y verifica las palabras clave, sin distinguir mayúsculas ni acentos.

Por cada coincidencia se crea una alerta para el usuario que guardó la búsqueda.

Código: `backend/services/matching.js` y `backend/utils/distancia.js`.

---

## Stack

**Frontend:** React, Vite, React Router, Leaflet / React-Leaflet, PWA (vite-plugin-pwa)

**Backend:** Node.js, Express, Prisma ORM, PostgreSQL, JWT, bcryptjs, Multer, Cloudinary

**Infraestructura:**

| Parte | Servicio |
| --- | --- |
| Frontend | Vercel |
| Backend (API) | Render |
| Base de datos | PostgreSQL en Neon |
| Fotos | Cloudinary |
| Direcciones y mapas | OpenStreetMap (Nominatim y teselas) |

```text
Navegador ──► Vercel (React)  ──►  Render (Express API)  ──►  Neon (PostgreSQL)
                                          │
                                          └──►  Cloudinary (fotos)
```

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
| --- | --- | --- |
| `DATABASE_URL` | Backend | Conexión a PostgreSQL |
| `JWT_SECRET` | Backend | Firma de los tokens de sesión |
| `CLOUDINARY_URL` | Backend | Subida de fotos (opcional en local) |
| `FRONTEND_URL` | Backend | Origen permitido por CORS en producción |
| `PORT` | Backend | Puerto del servidor (lo asigna Render) |
| `VITE_API_URL` | Frontend | URL de la API |

---

## API

| Método | Ruta | Descripción | Requiere login |
| --- | --- | --- | --- |
| POST | `/usuarios` | Registro | No |
| POST | `/auth/login` | Inicio de sesión (devuelve JWT) | No |
| GET / PATCH | `/usuarios/me` | Ver y editar el perfil | Sí |
| GET | `/categorias` | Listar categorías | No |
| POST | `/categorias` | Crear categoría | No |
| GET | `/publicaciones` | Listar publicaciones activas. Filtros opcionales: `categoriaId`, `lat`, `lng`, `radioKm` | No |
| GET | `/publicaciones/:id` | Detalle de una publicación | No |
| POST | `/publicaciones` | Crear publicación (genera alertas) | Sí |
| PUT | `/publicaciones/:id` | Modificar publicación (solo el dueño) | Sí |
| DELETE | `/publicaciones/:id` | Eliminar publicación, borrado lógico (solo el dueño) | Sí |
| POST | `/publicaciones/:id/fotos` | Subir fotos (solo el dueño) | Sí |
| GET / POST | `/busquedas` | Listar y crear búsquedas guardadas | Sí |
| DELETE | `/busquedas/:id` | Eliminar búsqueda | Sí |
| GET | `/busquedas/alertas` | Ver alertas | Sí |
| PATCH | `/busquedas/alertas/:id/leida` | Marcar alerta como leída | Sí |

Las rutas que devuelven publicaciones entregan siempre la ubicación aproximada, nunca la exacta.

En `backend/postman` hay una colección de Postman para probar los endpoints.

---

## Próximos pasos

- Recuperación de contraseña con link por correo.
- Modificar la ubicación y las fotos de una publicación ya creada.

---

## Autora

**Luisina Müller** — Desarrolladora Full Stack Junior

- GitHub: [luisimuller](https://github.com/luisimuller)
- Portfolio: [luisina-muller.vercel.app](https://luisina-muller.vercel.app)
