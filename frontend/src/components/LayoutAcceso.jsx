import "../pages/Login.css";

const FRASES = [
  "Vendé lo que te sobró",
  "Encontrá lo que te falta",
  "Ladrillos",
  "Aberturas",
  "Maderas",
  "Cerámicos",
  "Herramientas",
  "Pinturas",
];

const BENEFICIOS = [
  {
    titulo: "Tu dirección nunca se muestra",
    detalle: "En el mapa se ve solo una zona aproximada.",
    icono: (
      <>
        <rect x="4" y="10" width="16" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      </>
    ),
  },
  {
    titulo: "Coordinás directo por WhatsApp",
    detalle: "Hablás con quien publica, sin intermediarios.",
    icono: <path d="M21 12a8 8 0 0 1-11.8 7L3 21l2-6.2A8 8 0 1 1 21 12Z" />,
  },
  {
    titulo: "Sin comisiones",
    detalle: "Publicar y contactar es gratis.",
    icono: <path d="M20 6 9 17l-5-5" />,
  },
];

// Pantalla dividida de Ingresar y Registrarse: marca a la izquierda, formulario a la derecha.
function LayoutAcceso({ children }) {
  const frases = FRASES.map((frase) => (
    <span key={frase} className="acceso__cinta-frase">
      {frase}
      <span className="acceso__cinta-punto" />
    </span>
  ));

  return (
    <div className="acceso">
      <section className="acceso__marca">
        <div className="acceso__logo">
          <span className="acceso__logo-icono" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M3 21h18M5 21V10l7-5 7 5v11M9 21v-6h6v6" />
            </svg>
          </span>
          De Obra en Obra
        </div>

        <div>
          <p className="acceso__eyebrow">Materiales de obra, cerca tuyo</p>
          <h1 className="acceso__titulo">
            Lo que sobra en una obra, falta en otra
          </h1>
          <p className="acceso__bajada">
            Comprá y vendé sobrantes de construcción a vecinos de tu zona.
          </p>
          <ul className="acceso__beneficios">
            {BENEFICIOS.map((beneficio) => (
              <li key={beneficio.titulo}>
                <span className="acceso__beneficio-icono">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    {beneficio.icono}
                  </svg>
                </span>
                <span>
                  <strong>{beneficio.titulo}</strong>
                  <br />
                  {beneficio.detalle}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <span className="acceso__pie">Santa Fe, Argentina</span>
      </section>

      <section className="acceso__panel">
        <div className="acceso__cinta" aria-hidden="true">
          <div className="acceso__cinta-texto">
            {frases}
            {frases}
          </div>
        </div>
        <div className="acceso__contenido">{children}</div>
      </section>
    </div>
  );
}

export default LayoutAcceso;
