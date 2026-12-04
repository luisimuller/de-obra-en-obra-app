import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import apiFetch from "../services/api";
import geocodificarDireccion from "../services/geocodificar";
import "./Busquedas.css";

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
        <div>
          <span className="busquedas__eyebrow">N.° 04 — Alertas</span>
          <h1>Mis búsquedas</h1>
        </div>
        <Link to="/publicaciones" className="busquedas__volver">
          ← Volver al tablón
        </Link>
      </header>

      {error && <p className="mensaje-error">{error}</p>}

      <section className="busquedas__tarjeta">
        <h2>Avisame cuando aparezca…</h2>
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

          <button type="submit" disabled={cargando}>
            {cargando ? "Guardando..." : "Guardar búsqueda"}
          </button>
        </form>
      </section>

      <section>
        <h2 className="busquedas__titulo-seccion">
          Alertas{" "}
          {sinLeer > 0 && (
            <span className="busquedas__contador">{sinLeer} sin leer</span>
          )}
        </h2>

        {alertas.length === 0 ? (
          <p className="busquedas__vacio">
            Todavía no tenés alertas. Cuando alguien publique algo que coincida
            con tus búsquedas, aparece acá.
          </p>
        ) : (
          <ul className="busquedas__lista">
            {alertas.map((alerta) => (
              <li
                key={alerta.id}
                className={`alerta ${alerta.leida ? "" : "alerta--nueva"}`}
              >
                <div>
                  <strong>{alerta.publicacion.titulo}</strong>
                  <span className="alerta__meta">
                    [ {alerta.publicacion.categoria.nombre} ] · $
                    {alerta.publicacion.precio.toLocaleString("es-AR")}
                  </span>
                </div>
                <div className="alerta__acciones">
                  <Link to={`/publicaciones/${alerta.publicacion.id}`}>
                    Ver
                  </Link>
                  {!alerta.leida && (
                    <button onClick={() => marcarLeida(alerta.id)}>
                      Marcar leída
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="busquedas__titulo-seccion">Búsquedas guardadas</h2>

        {busquedas.length === 0 ? (
          <p className="busquedas__vacio">No tenés búsquedas guardadas.</p>
        ) : (
          <ul className="busquedas__lista">
            {busquedas.map((busqueda) => (
              <li key={busqueda.id} className="alerta">
                <div>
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
                  className="boton-secundario"
                  onClick={() => eliminarBusqueda(busqueda.id)}
                >
                  Eliminar
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default Busquedas;
