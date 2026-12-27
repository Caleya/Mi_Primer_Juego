import { useEffect, useRef, useState } from "react";
import Infierno from "./game/infierno/Infierno.jsx";
import { leer, guardar } from "./services/memoria.js";

export default function App() {
  const [aceptado, setAceptado] = useState(() => leer("aviso") === true);
  const tierra = useRef(null);

  useEffect(() => { if (aceptado) tierra.current.scrollIntoView(); }, [aceptado]);

  if (!aceptado)
    return (
      <section>
        <h1>+18 · Humor negro</h1>
        <p>Tus respuestas se envían al servidor del juego para puntuarlas y no se guardan.
           No escribas datos personales.</p>
        <button onClick={() => { guardar("aviso", true); setAceptado(true); }}>Acepto</button>
      </section>
    );

  const ir = (id) => document.getElementById(id).scrollIntoView({ behavior: "smooth" });

  return (
    <main>
      <section id="cielo">
        <h1>↑ Cielo</h1>
        <p>Próximamente. San Pedro está en la pausa del café.</p>
        <button onClick={() => ir("tierra")}>Bajar</button>
      </section>
      <section id="tierra" ref={tierra}>
        <h1>● Tierra</h1>
        <p>Próximamente. Aún estamos en obras.</p>
        <button onClick={() => ir("cielo")}>↑ Subir</button>
        <button onClick={() => ir("infierno")}>↓ Bajar</button>
      </section>
      <section id="infierno">
        <h1>↓ Infierno</h1>
        <Infierno />
        <button onClick={() => ir("tierra")}>↑ Volver</button>
      </section>
    </main>
  );
}