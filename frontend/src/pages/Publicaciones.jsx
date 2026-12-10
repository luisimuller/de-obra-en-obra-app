import { useEffect, useState } from "react";
import { iconoPorCategoria } from "../components/Iconos";
import "./Publicaciones.css";
import { Link } from "react-router-dom";
import apiFetch, { API_URL } from "../services/api";
import { buscarDirecciones } from "../services/geocodificar";
import MapaPin from "../components/MapaPin";

const urlFoto = (url) => (url.startsWith("http") ? url : `${API_URL}${url}`);

const RADIOS = [2, 5, 10, 25, 50];
const CLAVE_FILTROS = "tablon-filtros";

function formatearDistancia(km) {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toLocaleString("es-AR")} km`;
}

// "Publicado hoy", "hace 3 días", etc.
function haceCuanto(fecha) {
  const dias = Math.floor((Date.now() - new Date(fecha)) / 86400000);
  if (dias <= 0) return "Publicado hoy";
  if (dias === 1) return "Publicado ayer";
  if (dias < 7) return `Publicado hace ${dias} días`;
  if (dias < 30) {
    const semanas = Math.floor(dias / 7);
    return `Publicado hace ${semanas} ${semanas === 1 ? "semana" : "semanas"}`;
  }
  const meses = Math.floor(dias / 30);
  return `Publicado hace ${meses} ${meses === 1 ? "mes" : "meses"}`;
}

// Recupera los filtros de la última visita (si el navegador lo permite).
function leerFiltrosGuardados() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_FILTROS)) || {};
  } catch {
    return {};
  }
}

function Publicaciones() {
  const [guardados] = useState(leerFiltrosGuardados);

  const [publicaciones, setPublicaciones] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);

  const [categoriaId, setCategoriaId] = useState(guardados.categoriaId || "");
  const [radioKm, setRadioKm] = useState(guardados.radioKm || 10);
  const [ubicacion, setUbicacion] = useState(guardados.ubicacion || null);

  const [direccion, setDireccion] = useState("");
  const [buscandoUbicacion, setBuscandoUbicacion] = useState(false);
  const [errorUbicacion, setErrorUbicacion] = useState("");
  const [opciones, setOpciones] = useState([]);
  const [ajuste, setAjuste] = useState(null);

  useEffect(() => {
    apiFetch("/categorias")
      .then(setCategorias)
      .catch(() => {});
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        CLAVE_FILTROS,
        JSON.stringify({ categoriaId, radioKm, ubicacion }),
      );
    } catch {
      // Si el navegador no deja guardar, los filtros funcionan igual.
    }

    async function cargarPublicaciones() {
      setCargando(true);
      setError("");

      const parametros = new URLSearchParams();
      if (categoriaId) parametros.set("categoriaId", categoriaId);
      if (ubicacion) {
        parametros.set("lat", ubicacion.latitud);
        parametros.set("lng", ubicacion.longitud);
        parametros.set("radioKm", radioKm);
      }

      try {
        const datos = await apiFetch(`/publicaciones?${parametros}`);
        setPublicaciones(datos);
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    }

    cargarPublicaciones();
  }, [categoriaId, radioKm, ubicacion]);

  function usarMiUbicacion() {
    setErrorUbicacion("");

    if (!navigator.geolocation) {
      setErrorUbicacion(
        "Tu navegador no permite compartir la ubicación. Escribí una dirección.",
      );
      return;
    }

    setBuscandoUbicacion(true);
    navigator.geolocation.getCurrentPosition(
      (posicion) => {
        setUbicacion({
          latitud: posicion.coords.latitude,
          longitud: posicion.coords.longitude,
          nombre: "Tu ubicación actual",
        });
        setBuscandoUbicacion(false);
      },
      () => {
        setErrorUbicacion(
          "No pudimos acceder a tu ubicación. Revisá el permiso del navegador o escribí una dirección.",
        );
        setBuscandoUbicacion(false);
      },
      { enableHighAccuracy: false, timeout: 10000 },
    );
  }

  async function buscarDireccion(evento) {
    evento.preventDefault();
    if (!direccion.trim()) return;

    setErrorUbicacion("");
    setOpciones([]);
    setBuscandoUbicacion(true);
    try {
      const resultados = await buscarDirecciones(direccion);
      setOpciones(resultados);
    } catch (err) {
      setErrorUbicacion(err.message);
    } finally {
      setBuscandoUbicacion(false);
    }
  }

  function elegirOpcion(opcion) {
    setOpciones([]);
    setDireccion("");

    if (opcion.exacta) {
      setUbicacion({
        latitud: opcion.latitud,
        longitud: opcion.longitud,
        nombre: opcion.nombre,
      });
      return;
    }

    // Si no encontró la altura exacta, abrimos el mapa para que la persona ubique el punto.
    const posicion = [opcion.latitud, opcion.longitud];
    setAjuste({
      centro: posicion,
      pin: posicion,
      zoom: opcion.soloCiudad ? 14 : 16,
      nombre: opcion.nombre,
      aviso: opcion.soloCiudad
        ? "No encontramos la calle: el pin está en el centro de la ciudad."
        : "Encontramos la calle pero no la altura exacta.",
    });
  }

  function ajustarUbicacionActual() {
    const posicion = [ubicacion.latitud, ubicacion.longitud];
    setAjuste({
      centro: posicion,
      pin: posicion,
      zoom: 15,
      nombre: ubicacion.nombre,
      aviso: "",
    });
  }

  function confirmarAjuste() {
    setUbicacion({
      latitud: ajuste.pin[0],
      longitud: ajuste.pin[1],
      nombre: ajuste.nombre,
    });
    setAjuste(null);
  }

  function quitarUbicacion() {
    setUbicacion(null);
    setErrorUbicacion("");
  }

  function limpiarFiltros() {
    setCategoriaId("");
    setUbicacion(null);
    setRadioKm(10);
    setErrorUbicacion("");
  }

  const hayFiltros = Boolean(categoriaId || ubicacion);
  const nombreCategoria = categorias.find(
    (c) => String(c.id) === String(categoriaId),
  )?.nombre;

  let resumen = `${publicaciones.length} ${publicaciones.length === 1 ? "material" : "materiales"}`;
  if (ubicacion) resumen += ` a menos de ${radioKm} km`;
  if (nombreCategoria) resumen += ` en ${nombreCategoria}`;

  return (
    <div className="tablon">
      <div className="tablon__banda">
        <div className="tablon__banda-contenido">
          <header className="tablon__header">
            <span className="tablon__eyebrow">
              Materiales de obra, cerca tuyo
            </span>
            <h1>Lo que sobra en una obra, falta en otra</h1>
            <p className="tablon__bajada">
              Comprá y vendé sobrantes de construcción a vecinos de tu zona.
            </p>
          </header>

          <section className="filtros" aria-label="Filtros">
            <div className="filtros__grupo filtros__grupo--ubicacion">
              <span className="filtros__etiqueta">Cerca de</span>

              {ubicacion ? (
                <div className="filtros__ubicacion-activa">
                  <span className="filtros__pin" aria-hidden="true" />
                  <span className="filtros__ubicacion-nombre">
                    {ubicacion.nombre}
                  </span>
                  <button
                    type="button"
                    className="filtros__ajustar"
                    onClick={ajustarUbicacionActual}
                  >
                    Ajustar
                  </button>
                  <button
                    type="button"
                    className="filtros__quitar"
                    onClick={quitarUbicacion}
                    aria-label="Quitar ubicación"
                  >
                    ×
                  </button>
                </div>
              ) : (
                <div className="filtros__ubicacion-opciones">
                  <button
                    type="button"
                    className="filtros__mi-ubicacion"
                    onClick={usarMiUbicacion}
                    disabled={buscandoUbicacion}
                  >
                    <span className="filtros__pin" aria-hidden="true" />
                    {buscandoUbicacion ? "Buscando..." : "Usar mi ubicación"}
                  </button>
                  <span className="filtros__o">o</span>
                  <form
                    className="filtros__direccion"
                    onSubmit={buscarDireccion}
                  >
                    <input
                      type="text"
                      placeholder="Ej: Derqui 1930, Santo Tomé, Santa Fe"
                      value={direccion}
                      onChange={(e) => setDireccion(e.target.value)}
                    />
                    <button type="submit" disabled={buscandoUbicacion}>
                      Buscar
                    </button>
                  </form>
                </div>
              )}
            </div>

            <div className="filtros__grupo">
              <label className="filtros__etiqueta" htmlFor="filtro-radio">
                Radio
              </label>
              <select
                id="filtro-radio"
                value={radioKm}
                onChange={(e) => setRadioKm(Number(e.target.value))}
                disabled={!ubicacion}
                title={
                  ubicacion
                    ? ""
                    : "Elegí una ubicación para filtrar por distancia"
                }
              >
                {RADIOS.map((km) => (
                  <option key={km} value={km}>
                    {km} km
                  </option>
                ))}
              </select>
            </div>

            <div className="filtros__grupo">
              <label className="filtros__etiqueta" htmlFor="filtro-categoria">
                Categoría
              </label>
              <select
                id="filtro-categoria"
                value={categoriaId}
                onChange={(e) => setCategoriaId(e.target.value)}
              >
                <option value="">Todas</option>
                {categorias.map((categoria) => (
                  <option key={categoria.id} value={categoria.id}>
                    {categoria.nombre}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {opciones.length > 0 && (
            <div className="opciones-ubicacion">
              <div className="opciones-ubicacion__cabecera">
                <span>
                  {opciones.length === 1
                    ? "¿Es esta la ubicación?"
                    : `Encontramos ${opciones.length} lugares. Elegí el correcto:`}
                </span>
                <button
                  type="button"
                  className="opciones-ubicacion__cerrar"
                  onClick={() => setOpciones([])}
                  aria-label="Cerrar opciones"
                >
                  ×
                </button>
              </div>
              <ul>
                {opciones.map((opcion) => (
                  <li key={opcion.id}>
                    <button
                      type="button"
                      className="opciones-ubicacion__opcion"
                      onClick={() => elegirOpcion(opcion)}
                      title={opcion.detalle}
                    >
                      <span className="filtros__pin" aria-hidden="true" />
                      <span className="opciones-ubicacion__textos">
                        <span className="opciones-ubicacion__nombre">
                          {opcion.nombre}
                        </span>
                        <span className="opciones-ubicacion__detalle">
                          {opcion.detalle}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="opciones-ubicacion__ayuda">
                Para ver menos opciones, escribí también la provincia: calle y
                altura, ciudad, provincia. Si no aparece la tuya, elegí la
                ciudad y ubicá el punto en el mapa.
              </p>
            </div>
          )}

          {ajuste && (
            <div className="ajuste-ubicacion">
              <div className="opciones-ubicacion__cabecera">
                <span>
                  {ajuste.aviso && <>{ajuste.aviso} </>}
                  Arrastrá el pin o tocá el mapa donde estás.
                </span>
                <button
                  type="button"
                  className="opciones-ubicacion__cerrar"
                  onClick={() => setAjuste(null)}
                  aria-label="Cerrar mapa"
                >
                  ×
                </button>
              </div>
              <MapaPin
                centro={ajuste.centro}
                zoom={ajuste.zoom}
                pin={ajuste.pin}
                onMover={(posicion) =>
                  setAjuste((actual) => ({ ...actual, pin: posicion }))
                }
                className="ajuste-ubicacion__mapa"
              />
              <div className="ajuste-ubicacion__acciones">
                <button
                  type="button"
                  className="ajuste-ubicacion__cancelar"
                  onClick={() => setAjuste(null)}
                >
                  Cancelar
                </button>
                <button type="button" onClick={confirmarAjuste}>
                  Usar esta ubicación
                </button>
              </div>
            </div>
          )}

          {errorUbicacion && <p className="mensaje-error">{errorUbicacion}</p>}

          <ul className="tablon__confianza">
            <li>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="4" y="10" width="16" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>
              Tu dirección nunca se muestra
            </li>
            <li>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M21 12a8 8 0 0 1-11.8 7L3 21l2-6.2A8 8 0 1 1 21 12Z" />
              </svg>
              Coordinás directo por WhatsApp
            </li>
            <li>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Sin comisiones
            </li>
          </ul>
        </div>
      </div>

      <div className="tablon__contenido">
        <div className="tablon__resumen">
          <span>{cargando ? "Buscando materiales..." : resumen}</span>
          {hayFiltros && (
            <button
              type="button"
              className="tablon__limpiar"
              onClick={limpiarFiltros}
            >
              Limpiar filtros
            </button>
          )}
        </div>

        {error && <p className="mensaje-error">{error}</p>}

        {!cargando && !error && publicaciones.length === 0 && (
          <div className="tablon__vacio">
            {hayFiltros ? (
              <>
                <p>No encontramos materiales con esos filtros.</p>
                <p>
                  {ubicacion && radioKm < 50
                    ? "Probá ampliar el radio o cambiar de categoría."
                    : "Probá con otra categoría o quitando la ubicación."}
                </p>
              </>
            ) : (
              <p>Todavía no hay publicaciones cargadas.</p>
            )}
          </div>
        )}

        <ul className="tablon__grilla">
          {publicaciones.map((publicacion) => (
            <li key={publicacion.id}>
              <Link to={`/publicaciones/${publicacion.id}`} className="tarjeta">
                <div
                  className={`tarjeta__imagen ${
                    publicacion.fotos.length === 0
                      ? "tarjeta__imagen--vacia"
                      : ""
                  }`}
                >
                  {publicacion.fotos.length > 0 ? (
                    <img
                      src={urlFoto(publicacion.fotos[0].url)}
                      alt={publicacion.titulo}
                    />
                  ) : (
                    iconoPorCategoria(publicacion.categoria.nombre)
                  )}
                  <span className="tarjeta__categoria">
                    {publicacion.categoria.nombre}
                  </span>
                </div>
                <div className="tarjeta__cuerpo">
                  <span className="tarjeta__precio">
                    ${publicacion.precio.toLocaleString("es-AR")}
                  </span>
                  <h2 className="tarjeta__titulo">{publicacion.titulo}</h2>
                  <span className="tarjeta__cantidad">
                    {publicacion.cantidad}
                    {publicacion.unidad ? ` ${publicacion.unidad}` : ""}
                  </span>
                  <div className="tarjeta__pie">
                    {publicacion.distanciaKm !== undefined ? (
                      <span className="tarjeta__distancia">
                        a {formatearDistancia(publicacion.distanciaKm)}
                      </span>
                    ) : (
                      <span className="tarjeta__vendedor">
                        {publicacion.vendedor.nombre}
                      </span>
                    )}
                    <span className="tarjeta__fecha">
                      {haceCuanto(publicacion.creadoEn)}
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default Publicaciones;
