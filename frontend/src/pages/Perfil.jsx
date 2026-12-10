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
    <div className="nueva-publicacion nueva-publicacion--angosta">
      <header className="perfil__encabezado">
        <span className="perfil__avatar" aria-hidden="true">
          {nombre
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((parte) => parte[0].toUpperCase())
            .join("")}
        </span>
        <div>
          <h1>{nombre || "Mi perfil"}</h1>
          <p>Tus datos de contacto</p>
        </div>
      </header>

      <div className="nueva-publicacion__tarjeta">
        <form onSubmit={guardarCambios}>
          <div className="campo">
            <label htmlFor="correo">Correo</label>
            <input id="correo" type="email" value={correo} disabled />
            <span className="campo__ayuda">El correo no se puede cambiar.</span>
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
            <label htmlFor="telefono">Celular</label>
            <input
              id="telefono"
              type="tel"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              placeholder="Ej: 342 5123456"
              required
            />
            <span className="campo__ayuda">
              Código de área sin 0 y sin 15. Es el número al que te escriben por
              WhatsApp.
            </span>
          </div>

          {error && <p className="mensaje-error">{error}</p>}
          {exito && <p className="mensaje-exito">{exito}</p>}

          <div className="nueva-publicacion__acciones">
            <button
              type="button"
              className="boton-secundario"
              onClick={() => navigate("/publicaciones")}
            >
              Volver
            </button>
            <button type="submit" disabled={cargando}>
              {cargando ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </div>

      <p className="perfil__nota">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="4" y="10" width="16" height="11" rx="2" />
          <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        </svg>
        Tu celular solo se usa para el botón de WhatsApp de tus publicaciones.
        Nunca mostramos tu dirección.
      </p>
    </div>
  );
}

export default Perfil;
