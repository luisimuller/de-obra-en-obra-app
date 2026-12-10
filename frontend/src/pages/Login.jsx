import { useState } from "react";
import apiFetch from "../services/api";
import LayoutAcceso from "../components/LayoutAcceso";
import { useNavigate, Link } from "react-router-dom";

function Login() {
  const [correo, setCorreo] = useState("");
  const [passwordHash, setPasswordHash] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();

  async function manejarSubmit(evento) {
    evento.preventDefault();
    setError("");
    setCargando(true);

    try {
      const datos = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ correo, passwordHash }),
      });

      localStorage.setItem("token", datos.token);
      navigate("/publicaciones");
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <LayoutAcceso>
      <div className="acceso-tarjeta">
        <h2>Ingresá a tu cuenta</h2>
        <p className="acceso-tarjeta__bajada">
          Para publicar materiales y guardar búsquedas.
        </p>
        <form onSubmit={manejarSubmit} autoComplete="off">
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
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              value={passwordHash}
              onChange={(e) => setPasswordHash(e.target.value)}
              required
            />
          </div>
          {error && <p className="mensaje-error">{error}</p>}
          <button type="submit" disabled={cargando}>
            {cargando ? "Ingresando..." : "Ingresar"}
          </button>
        </form>
        <p className="acceso-tarjeta__pie">
          ¿No tenés cuenta? <Link to="/registro">Registrate</Link>
        </p>
      </div>
    </LayoutAcceso>
  );
}

export default Login;
