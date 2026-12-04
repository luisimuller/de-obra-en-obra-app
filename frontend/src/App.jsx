import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Publicaciones from "./pages/Publicaciones";
import RutaPrivada from "./components/RutaPrivada";
import NuevaPublicacion from "./pages/NuevaPublicacion";
import DetallePublicacion from "./pages/DetallePublicacion";
import Registro from "./pages/Registro";
import Mapa from "./pages/Mapa";
import Busquedas from "./pages/Busquedas";
import Perfil from "./pages/Perfil";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/publicaciones"
          element={
            <RutaPrivada>
              <Publicaciones />
            </RutaPrivada>
          }
        />
        <Route path="/" element={<Navigate to="/login" />} />
        <Route
          path="/publicaciones/nueva"
          element={
            <RutaPrivada>
              <NuevaPublicacion />
            </RutaPrivada>
          }
        />
        <Route
          path="/publicaciones/:id"
          element={
            <RutaPrivada>
              <DetallePublicacion />
            </RutaPrivada>
          }
        />
        <Route
          path="/mapa"
          element={
            <RutaPrivada>
              <Mapa />
            </RutaPrivada>
          }
        />
        <Route
          path="/busquedas"
          element={
            <RutaPrivada>
              <Busquedas />
            </RutaPrivada>
          }
        />
        <Route
          path="/perfil"
          element={
            <RutaPrivada>
              <Perfil />
            </RutaPrivada>
          }
        />
        <Route
          path="/perfil"
          element={
            <RutaPrivada>
              <Perfil />
            </RutaPrivada>
          }
        />
        <Route
          path="/perfil"
          element={
            <RutaPrivada>
              <Perfil />
            </RutaPrivada>
          }
        />
        <Route path="/registro" element={<Registro />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
