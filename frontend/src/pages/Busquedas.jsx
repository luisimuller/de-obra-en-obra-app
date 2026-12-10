import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import apiFetch from "../services/api";
import geocodificarDireccion from "../services/geocodificar";
import { API_URL } from "../services/api";
import { iconoPorCategoria } from "../components/Iconos";
import "./Busquedas.css";

const urlFoto = (url) => (url.startsWith("http") ? url : `${API_URL}${url}`);

function Busquedas() {
  const [categorias, setCategorias] = useState([]);
  const [busquedas, setBusquedas] = useState([]);
  const [alertas, setAlertas] = useState([]);

  const [categoriaId, setCategoriaId] = useState("");
  const [palabrasClave, setPalabrasClave] = useState("");
  const [direccion, setDireccion] = useState("");
  const [radioKm, setRadioKm] = useState("10");
  const [precioMaximo, setPrecioMaximo] = useState("");

  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    async function cargarDatos() {
      try {
        const [datosCategorias, datosBusquedas, datosAlertas] =
          await Promise.all([
            apiFetch("/categorias"),
            apiFetch("/busquedas"),
            apiFetch("/busquedas/alertas"),
          ]);
        setCategorias(datosCategorias);
        setBusquedas(datosBusquedas);
        setAlertas(datosAlertas);
      } catch (err) {
        setError(err.message);
      }
    }

    cargarDatos();
  }, []);

  async function guardarBusqueda(evento) {
    evento.preventDefault();
    setError("");
    setCargando(true);

    try {
      const { latitud, longitud } = await geocodificarDireccion(direccion);

      const nueva = await apiFetch("/busquedas", {
        method: "POST",
        body: JSON.stringify({
          categoriaId,
          palabrasClave,
          latitud,
          longitud,
          radioKm,
          precioMaximo,
        }),
      });

      const categoria = categorias.find((c) => c.id === Number(categoriaId));
      setBusquedas([{ ...nueva, categoria }, ...busquedas]);

      setPalabrasClave("");
      setPrecioMaximo("");
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  async function eliminarBusqueda(id) {
    try {
      await apiFetch(`/busquedas/${id}`, { method: "DELETE" });
      setBusquedas(busquedas.filter((b) => b.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function marcarLeida(id) {
    try {
      await apiFetch(`/busquedas/alertas/${id}/leida`, { method: "PATCH" });
      setAlertas(alertas.map((a) => (a.id === id ? { ...a, leida: true } : a)));
    } catch (err) {
      setError(err.message);
    }
  }

  const sinLeer = alertas.filter((a) => !a.leida).length;

  return (
    <div className="busquedas">
      <header className="busquedas__header">
        <h1>Mis búsquedas</h1>
        <p>
          Guardá lo que buscás y te avisamos cuando alguien lo publique cerca
          tuyo.
        </p>
      </header>

      {error && <p className="mensaje-error">{error}</p>}

      <div className="busquedas__columnas">
        <section className="busquedas__tarjeta">
          <h2 className="busquedas__titulo-form">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0" />
            </svg>
            Avisame cuando aparezca…
          </h2>
          <form onSubmit={guardarBusqueda}>
            <div className="campo">
              <label htmlFor="categoria">Categoría</label>
              <select
                id="categoria"
                value={categoriaId}
                onChange={(e) => setCategoriaId(e.target.value)}
                required
              >
                <option value="">Elegí una categoría</option>
                {categorias.map((categoria) => (
                  <option key={categoria.id} value={categoria.id}>
                    {categoria.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="campo">
              <label htmlFor="palabrasClave">Palabras clave (opcional)</label>
              <input
                id="palabrasClave"
                type="text"
                value={palabrasClave}
                onChange={(e) => setPalabrasClave(e.target.value)}
                placeholder="Ej: ladrillo hueco"
              />
            </div>

            <div className="campo">
              <label htmlFor="direccion">Cerca de</label>
              <input
                id="direccion"
                type="text"
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
                placeholder="Ej: San Martín 2000, Santo Tomé, Santa Fe"
                required
              />
            </div>

            <div className="campo-fila">
              <div className="campo">
                <label htmlFor="radioKm">Radio (km)</label>
                <input
                  id="radioKm"
                  type="number"
                  min="1"
                  value={radioKm}
                  onChange={(e) => setRadioKm(e.target.value)}
                  required
                />
              </div>
              <div className="campo">
                <label htmlFor="precioMaximo">Precio máximo (opcional)</label>
                <input
                  id="precioMaximo"
                  type="number"
                  value={precioMaximo}
                  onChange={(e) => setPrecioMaximo(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={cargando}
              className="busquedas__guardar"
            >
              {cargando ? "Guardando..." : "Guardar búsqueda"}
            </button>
          </form>
        </section>

        <div className="busquedas__derecha">
          <section className="busquedas__tarjeta">
            <h2 className="busquedas__titulo-seccion">
              Alertas{" "}
              {sinLeer > 0 && (
                <span className="busquedas__contador">
                  {sinLeer} {sinLeer === 1 ? "nueva" : "nuevas"}
                </span>
              )}
            </h2>

            {alertas.length === 0 ? (
              <p className="busquedas__vacio">
                Todavía no tenés alertas. Cuando alguien publique algo que
                coincida con tus búsquedas, aparece acá.
              </p>
            ) : (
              <ul className="busquedas__lista">
                {alertas.map((alerta) => (
                  <li
                    key={alerta.id}
                    className={`alerta ${alerta.leida ? "" : "alerta--nueva"}`}
                  >
                    <span className="alerta__imagen">
                      {alerta.publicacion.fotos?.length > 0 ? (
                        <img
                          src={urlFoto(alerta.publicacion.fotos[0].url)}
                          alt=""
                        />
                      ) : (
                        iconoPorCategoria(alerta.publicacion.categoria.nombre)
                      )}
                    </span>
                    <div className="alerta__textos">
                      <strong>{alerta.publicacion.titulo}</strong>
                      <span className="alerta__meta">
                        {alerta.publicacion.categoria.nombre} · $
                        {alerta.publicacion.precio.toLocaleString("es-AR")}
                      </span>
                    </div>
                    <div className="alerta__acciones">
                      <Link to={`/publicaciones/${alerta.publicacion.id}`}>
                        Ver
                      </Link>
                      {!alerta.leida && (
                        <button
                          className="alerta__leida"
                          onClick={() => marcarLeida(alerta.id)}
                        >
                          Marcar como vista
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="busquedas__tarjeta">
            <h2 className="busquedas__titulo-seccion">Búsquedas guardadas</h2>

            {busquedas.length === 0 ? (
              <p className="busquedas__vacio">No tenés búsquedas guardadas.</p>
            ) : (
              <ul className="busquedas__lista">
                {busquedas.map((busqueda) => (
                  <li key={busqueda.id} className="alerta">
                    <div className="alerta__textos">
                      <strong>{busqueda.categoria?.nombre}</strong>
                      <span className="alerta__meta">
                        {busqueda.palabrasClave
                          ? `"${busqueda.palabrasClave}" · `
                          : ""}
                        hasta {busqueda.radioKm} km
                        {busqueda.precioMaximo
                          ? ` · máx. $${busqueda.precioMaximo.toLocaleString("es-AR")}`
                          : ""}
                      </span>
                    </div>
                    <button
                      className="alerta__eliminar"
                      onClick={() => eliminarBusqueda(busqueda.id)}
                      aria-label="Eliminar búsqueda"
                      title="Eliminar búsqueda"
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" />
                      </svg>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default Busquedas;
