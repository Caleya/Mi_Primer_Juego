import { useEffect, useRef, useState } from "react";
import Cielo from "./game/cielo/Cielo.jsx";
import Tierra from "./game/tierra/Tierra.jsx";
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
      <section id="cielo" ref={Cielo}>
        <h1>↑ Cielo</h1>
        <p>Próximamente. San Pedro está en la pausa del café.</p>
        <button onClick={() => ir("Tierra")}>Bajar</button>
      </section>
      <section id="tierra" ref={Tierra}>
        <h1>● Tierra</h1>
        <p>Próximamente. Aún estamos en obras.</p>
        <button onClick={() => ir("Cielo")}>↑ Subir</button>
        <button onClick={() => ir("Infierno")}>↓ Bajar</button>
      </section>
      <section id="infierno" ref={Infierno}>
        <h1>↓ Infierno</h1>
        <Infierno />
        <button onClick={() => ir("Tierra")}>↑ Volver</button>
      </section>
    </main>
  );
}