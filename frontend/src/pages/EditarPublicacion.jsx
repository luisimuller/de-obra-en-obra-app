import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import apiFetch from "../services/api";
import "./NuevaPublicacion.css";

function EditarPublicacion() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [categorias, setCategorias] = useState([]);
  const [categoriaId, setCategoriaId] = useState("");
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [cantidad, setCantidad] = useState("");
  const [unidad, setUnidad] = useState("");
  const [precio, setPrecio] = useState("");
  const [error, setError] = useState("");
  const [listo, setListo] = useState(false);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    async function cargarDatos() {
      try {
        const [publicacion, usuario, listaCategorias] = await Promise.all([
          apiFetch(`/publicaciones/${id}`),
          apiFetch("/usuarios/me"),
          apiFetch("/categorias"),
        ]);

        if (publicacion.vendedor.id !== usuario.id) {
          navigate(`/publicaciones/${id}`);
          return;
        }

        setCategorias(listaCategorias);
        setCategoriaId(String(publicacion.categoriaId));
        setTitulo(publicacion.titulo);
        setDescripcion(publicacion.descripcion || "");
        setCantidad(publicacion.cantidad);
        setUnidad(publicacion.unidad || "");
        setPrecio(publicacion.precio);
        setListo(true);
      } catch (err) {
        setError(err.message);
      }
    }

    cargarDatos();
  }, [id, navigate]);

  async function manejarSubmit(evento) {
    evento.preventDefault();
    setError("");
    setGuardando(true);

    try {
      await apiFetch(`/publicaciones/${id}`, {
        method: "PUT",
        body: JSON.stringify({
          categoriaId,
          titulo,
          descripcion,
          cantidad,
          unidad,
          precio,
        }),
      });
      navigate(`/publicaciones/${id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  if (!listo) {
    return (
      <div className="nueva-publicacion">
        {error ? <p className="mensaje-error">{error}</p> : <p>Cargando...</p>}
      </div>
    );
  }

  return (
    <div className="nueva-publicacion">
      <div className="nueva-publicacion__tarjeta">
        <span className="nueva-publicacion__eyebrow">
          N.° 03 — Editar material
        </span>
        <h1>Modificar publicación</h1>

        <form onSubmit={manejarSubmit}>
          <div className="campo">
            <label htmlFor="categoria">Categoría</label>
            <select
              id="categoria"
              value={categoriaId}
              onChange={(e) => setCategoriaId(e.target.value)}
              required
            >
              {categorias.map((categoria) => (
                <option key={categoria.id} value={categoria.id}>
                  {categoria.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="campo">
            <label htmlFor="titulo">Título</label>
            <input
              id="titulo"
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              required
            />
          </div>

          <div className="campo">
            <label htmlFor="descripcion">Descripción</label>
            <textarea
              id="descripcion"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={5}
            />
          </div>

          <div className="campo-fila">
            <div className="campo">
              <label htmlFor="cantidad">Cantidad</label>
              <input
                id="cantidad"
                type="number"
                value={cantidad}
                onChange={(e) => setCantidad(e.target.value)}
              />
            </div>
            <div className="campo">
              <label htmlFor="unidad">Unidad (opcional)</label>
              <input
                id="unidad"
                type="text"
                value={unidad}
                onChange={(e) => setUnidad(e.target.value)}
              />
            </div>
          </div>

          <div className="campo">
            <label htmlFor="precio">Precio</label>
            <input
              id="precio"
              type="number"
              value={precio}
              onChange={(e) => setPrecio(e.target.value)}
              required
            />
          </div>

          {error && <p className="mensaje-error">{error}</p>}

          <div className="nueva-publicacion__acciones">
            <button
              type="button"
              className="boton-secundario"
              onClick={() => navigate(`/publicaciones/${id}`)}
            >
              Cancelar
            </button>
            <button type="submit" disabled={guardando}>
              {guardando ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditarPublicacion;