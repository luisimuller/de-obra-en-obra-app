import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiFetch from "../services/api";
import SelectorUbicacion from "../components/SelectorUbicacion";
import "./NuevaPublicacion.css";

function NuevaPublicacion() {
  const [categorias, setCategorias] = useState([]);
  const [categoriaId, setCategoriaId] = useState("");
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [cantidad, setCantidad] = useState("");
  const [unidad, setUnidad] = useState("");
  const [precio, setPrecio] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();
  const [categoriaNueva, setCategoriaNueva] = useState("");
  const [fotos, setFotos] = useState([]);
  const [ubicacion, setUbicacion] = useState(null);

  useEffect(() => {
    async function cargarCategorias() {
      try {
        const datos = await apiFetch("/categorias");
        setCategorias(datos);
      } catch (err) {
        console.error(err);
        setError("No se pudieron cargar las categorías");
      }
    }

    cargarCategorias();
  }, []);

  async function manejarSubmit(evento) {
    evento.preventDefault();
    setError("");
    setCargando(true);

    try {
      if (!ubicacion) {
        throw new Error("Ubicá el material en el mapa antes de publicar");
      }
      let categoriaIdFinal = categoriaId;

      if (categoriaId === "otra") {
        if (!categoriaNueva.trim()) {
          throw new Error("Escribí el nombre de la categoría nueva");
        }

        const categoriaCreada = await apiFetch("/categorias", {
          method: "POST",
          body: JSON.stringify({ nombre: categoriaNueva }),
        });

        categoriaIdFinal = categoriaCreada.id;
      }

      const { latitud, longitud } = ubicacion;

      const nuevaPublicacion = await apiFetch("/publicaciones", {
        method: "POST",
        body: JSON.stringify({
          categoriaId: categoriaIdFinal,
          titulo,
          descripcion,
          cantidad,
          unidad,
          precio,
          latitud,
          longitud,
        }),
      });

      if (fotos.length > 0) {
        const formData = new FormData();
        fotos.forEach((archivo) => formData.append("fotos", archivo));

        await apiFetch(`/publicaciones/${nuevaPublicacion.id}/fotos`, {
          method: "POST",
          body: formData,
        });
      }

      navigate("/publicaciones");
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="nueva-publicacion">
      <header className="nueva-publicacion__encabezado">
        <h1>Publicar un material</h1>
        <p>Completá los datos y queda visible para la gente de tu zona.</p>
      </header>

      <form onSubmit={manejarSubmit} className="nueva-publicacion__form">
        <section className="paso">
          <div className="paso__titulo">
            <span className="paso__numero">1</span>
            <div>
              <h2>¿Qué publicás?</h2>
              <p>Un título claro ayuda a que te encuentren.</p>
            </div>
          </div>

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
              <option value="otra">Otra (crear nueva)</option>
            </select>
          </div>

          {categoriaId === "otra" && (
            <div className="campo">
              <label htmlFor="categoriaNueva">
                Nombre de la categoría nueva
              </label>
              <input
                id="categoriaNueva"
                type="text"
                value={categoriaNueva}
                onChange={(e) => setCategoriaNueva(e.target.value)}
                placeholder="Ej: Herramientas eléctricas"
                required
              />
            </div>
          )}

          <div className="campo">
            <label htmlFor="titulo">Título</label>
            <input
              id="titulo"
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ej: Ladrillos huecos sobrantes"
              required
            />
          </div>

          <div className="campo">
            <label htmlFor="descripcion">Descripción</label>
            <textarea
              id="descripcion"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={3}
              placeholder="Contá el estado, de dónde sobró, si está bajo techo…"
            />
          </div>
        </section>

        <section className="paso">
          <div className="paso__titulo">
            <span className="paso__numero">2</span>
            <div>
              <h2>Cantidad y precio</h2>
              <p>El precio final lo arreglás con quien te contacte.</p>
            </div>
          </div>

          <div className="campo-fila campo-fila--tres">
            <div className="campo">
              <label htmlFor="cantidad">Cantidad</label>
              <input
                id="cantidad"
                type="number"
                value={cantidad}
                onChange={(e) => setCantidad(e.target.value)}
                placeholder="Ej: 180"
              />
            </div>
            <div className="campo">
              <label htmlFor="unidad">Unidad (opcional)</label>
              <input
                id="unidad"
                type="text"
                value={unidad}
                onChange={(e) => setUnidad(e.target.value)}
                placeholder="Ej: unidades, m², bolsas"
              />
            </div>
            <div className="campo">
              <label htmlFor="precio">Precio</label>
              <input
                id="precio"
                type="number"
                value={precio}
                onChange={(e) => setPrecio(e.target.value)}
                placeholder="$"
                required
              />
            </div>
          </div>
        </section>

        <section className="paso">
          <div className="paso__titulo">
            <span className="paso__numero">3</span>
            <div>
              <h2>Fotos</h2>
              <p>Opcional, pero ayudan a que se vea el estado del material.</p>
            </div>
          </div>

          <label htmlFor="fotos" className="zona-fotos">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <circle cx="9" cy="10" r="2" />
              <path d="m21 15-5-5L5 19" />
            </svg>
            <span className="zona-fotos__titulo">
              {fotos.length > 0
                ? `${fotos.length} ${fotos.length === 1 ? "foto elegida" : "fotos elegidas"}`
                : "Tocá para elegir tus fotos"}
            </span>
            <span className="zona-fotos__ayuda">
              {fotos.length > 0
                ? fotos.map((foto) => foto.name).join(", ")
                : "Hasta 5 fotos, en JPG o PNG."}
            </span>
            <input
              id="fotos"
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setFotos(Array.from(e.target.files).slice(0, 5))}
            />
          </label>
        </section>

        <section className="paso">
          <div className="paso__titulo">
            <span className="paso__numero">4</span>
            <div>
              <h2>Ubicación</h2>
              <p>Los demás ven solo una zona aproximada, nunca tu dirección.</p>
            </div>
          </div>
          <SelectorUbicacion onChange={setUbicacion} />
        </section>

        {error && <p className="mensaje-error">{error}</p>}

        <div className="nueva-publicacion__acciones">
          <button
            type="button"
            className="boton-secundario"
            onClick={() => navigate("/publicaciones")}
          >
            Cancelar
          </button>
          <button type="submit" disabled={cargando}>
            {cargando ? "Publicando..." : "Publicar material"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default NuevaPublicacion;
