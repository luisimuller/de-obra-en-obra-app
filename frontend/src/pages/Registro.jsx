import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import apiFetch from "../services/api";
import LayoutAcceso from "../components/LayoutAcceso";

function Registro() {
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [passwordHash, setPasswordHash] = useState("");
  const [confirmarPassword, setConfirmarPassword] = useState("");
  const [telefono, setTelefono] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();

  async function manejarSubmit(evento) {
    evento.preventDefault();
    setError("");

    if (passwordHash !== confirmarPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }

    setCargando(true);

    try {
      await apiFetch("/usuarios", {
        method: "POST",
        body: JSON.stringify({ nombre, correo, passwordHash, telefono }),
      });

      navigate("/login");
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <LayoutAcceso>
      <div className="acceso-tarjeta">
        <h2>Crear cuenta</h2>
        <p className="acceso-tarjeta__bajada">
          Es gratis y te lleva un minuto.
        </p>
        <form onSubmit={manejarSubmit} autoComplete="off">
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
            <label htmlFor="correo">Correo</label>
            <input
              id="correo"
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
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
              Sin 0 y sin 15. Es el número al que te escriben por WhatsApp.
            </span>
          </div>
          <div className="campo">
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              value={passwordHash}
              onChange={(e) => setPasswordHash(e.target.value)}
              required
            />
          </div>
          <div className="campo">
            <label htmlFor="confirmar">Confirmar contraseña</label>
            <input
              id="confirmar"
              type="password"
              value={confirmarPassword}
              onChange={(e) => setConfirmarPassword(e.target.value)}
              required
            />
          </div>
          {error && <p className="mensaje-error">{error}</p>}
          <button type="submit" disabled={cargando}>
            {cargando ? "Creando cuenta..." : "Crear cuenta"}
          </button>
        </form>
        <p className="acceso-tarjeta__pie">
          ¿Ya tenés cuenta? <Link to="/login">Iniciar sesión</Link>
        </p>
      </div>
    </LayoutAcceso>
  );
}

export default Registro;
