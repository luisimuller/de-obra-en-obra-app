import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import apiFetch from "../services/api";
import "./Navbar.css";

function Navbar() {
  const [alertasSinLeer, setAlertasSinLeer] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    apiFetch("/busquedas/alertas")
      .then((alertas) =>
        setAlertasSinLeer(alertas.filter((a) => !a.leida).length),
      )
      .catch(() => {});
  }, []);

  function cerrarSesion() {
    localStorage.removeItem("token");
    navigate("/login");
  }

  const claseEnlace = ({ isActive }) =>
    isActive ? "navbar__enlace navbar__enlace--activo" : "navbar__enlace";

  return (
    <nav className="navbar">
      <div className="navbar__fila">
        <Link to="/publicaciones" className="navbar__logo">
          <span className="navbar__marca" aria-hidden="true">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.4"
            >
              <path d="M3 21h18M5 21V10l7-5 7 5v11M9 21v-6h6v6" />
            </svg>
          </span>
          De Obra en Obra
        </Link>

        <div className="navbar__enlaces">
          <NavLink to="/publicaciones" end className={claseEnlace}>
            Tablón
          </NavLink>
          <NavLink to="/mapa" className={claseEnlace}>
            Mapa
          </NavLink>
          <NavLink to="/busquedas" className={claseEnlace}>
            Mis búsquedas
            {alertasSinLeer > 0 && (
              <span className="navbar__contador">{alertasSinLeer}</span>
            )}
          </NavLink>
          <NavLink to="/perfil" className={claseEnlace}>
            Perfil
          </NavLink>
        </div>

        <Link to="/publicaciones/nueva" className="navbar__publicar">
          Publicar material
        </Link>
        <button className="navbar__salir" onClick={cerrarSesion}>
          Salir
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
