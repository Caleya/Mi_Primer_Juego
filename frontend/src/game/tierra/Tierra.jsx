import { useState } from "react";
import { useReto } from "../../hooks/useReto.js";

const ICONOS = { VIVO: "😎", HERIDO: "🤕", MUERTO: "💀" };

export default function Tierra() {
  const { reto, final, error, enviando, enviar } = useReto("TIERRA");
  const [texto, setTexto] = useState("");

  if (final) {
    const r = final.resultados[0];
    return (
      <>
        <h2>{ICONOS[r.estado]} {r.estado} · {r.puntos}/100</h2>
        <p>{r.veredicto}</p>
        <p>Días sobreviviendo: {final.racha}</p>
        <button onClick={() => navigator.clipboard.writeText(
          `🌍 Tierra ${final.fecha}: ${ICONOS[r.estado]} ${r.estado} ${r.puntos}/100`)}>
          Presumir
        </button>
      </>
    );
  }
  if (!reto) return <p>{error || "Buscando un marrón..."}</p>;

  const escenario = reto.escenarios[0];
  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      if (texto.trim()) enviar([{ escenarioId: escenario.id, respuesta: texto }]);
    }}>
      <p>Marrón del día: {escenario.enunciado}</p>
      <textarea value={texto} onChange={(e) => setTexto(e.target.value)}
                maxLength={240} rows={3} placeholder="¿Cuál es tu plan?" />
      <br />
      <button disabled={enviando}>{enviando ? "Rezando..." : "Intentarlo"}</button>
      {error && <p>{error}</p>}
    </form>
  );
}