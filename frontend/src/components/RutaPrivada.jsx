import { Navigate } from "react-router-dom";
import Navbar from "./Navbar";

function RutaPrivada({ children }) {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" />;
  }

  return (
    <>
      <Navbar />
      {children}
    </>
  );
}

export default RutaPrivada;
