import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiFetch from "../services/api";
import "./NuevaPublicacion.css";
import "./Perfil.css";

function Perfil() {
  const [correo, setCorreo] = useState("");
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [error, setError] = useState("");
  const [exito, setExito] = useState("");
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    async function cargarPerfil() {
      try {
        const usuario = await apiFetch("/usuarios/me");
        setCorreo(usuario.correo);
        setNombre(usuario.nombre);
        setTelefono(usuario.telefono || "");
      } catch (err) {
        setError(err.message);
      }
    }

    cargarPerfil();
  }, []);

  async function guardarCambios(evento) {
    evento.preventDefault();
    setError("");
    setExito("");
    setCargando(true);

    try {
      await apiFetch("/usuarios/me", {
        method: "PATCH",
        body: JSON.stringify({ nombre, telefono }),
      });
      setExito("Tus datos se guardaron correctamente.");
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="nueva-publicacion">
      <div className="nueva-publicacion__tarjeta">
        <span className="nueva-publicacion__eyebrow">N.° 05 — Perfil</span>
        <h1>Mis datos</h1>

        <form onSubmit={guardarCambios}>
          <div className="campo">
            <label htmlFor="correo">Correo (no se puede cambiar)</label>
            <input id="correo" type="email" value={correo} disabled />
          </div>

          <div className="campo">
            <label htmlFor="nombre">Nombre</label>
            <input
              id="nombre"
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </div>

          <div className="campo">
            <label htmlFor="telefono">Celular (para que te contacten por WhatsApp)</label>
            <input
              id="telefono"
              type="tel"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              placeholder="Ej: 342 5123456 (código de área sin 0 y sin 15)"
              required
            />
          </div>

          {error && <p className="mensaje-error">{error}</p>}
          {exito && <p className="mensaje-exito">{exito}</p>}

          <div className="nueva-publicacion__acciones">
            <button type="button" className="boton-secundario" onClick={() => navigate("/publicaciones")}>
              Volver
            </button>
            <button type="submit" disabled={cargando}>
              {cargando ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Perfil;