import { useState } from "react";
import { useReto } from "../../hooks/useReto.js";

export default function Infierno() {
  const { reto, final, error, enviando, enviar } = useReto("INFIERNO");
  const [jugadas, setJugadas] = useState([]);
  const [texto, setTexto] = useState("");

  if (final) {
    const total = final.resultados.reduce((s, r) => s + r.puntos, 0);
    const cuadros = final.resultados
      .map((r) => (r.puntos >= 70 ? "🟩" : r.puntos >= 30 ? "🟨" : "🟥")).join("");
    return (
      <>
        <h2>{total}/500 · Racha: {final.racha}</h2>
        {final.resultados.map((r) => (
          <p key={r.id}>
            <b>{r.puntos}</b> · {r.veredicto}
            {r.rarezaNpc !== null && ` (${r.rarezaNpc}% NPC)`}
          </p>
        ))}
        <button onClick={() => navigator.clipboard.writeText(
          `🔥 Infierno ${final.fecha}: ${total}/500 ${cuadros}`)}>
          Difundir el mal
        </button>
      </>
    );
  }
  if (!reto) return <p>{error || "Encendiendo calderas..."}</p>;

  const i = Math.min(jugadas.length, 4);

  function responder(e) {
    e.preventDefault();
    if (!texto.trim() || enviando) return;
    const nuevas = [...jugadas.slice(0, 4), { escenarioId: reto.escenarios[i].id, respuesta: texto }];
    setJugadas(nuevas);
    if (nuevas.length < 5) setTexto("");
    else enviar(nuevas);
  }

  return (
    <form onSubmit={responder}>
      <p>Tortura {i + 1}/5 · {reto.escenarios[i].enunciado}</p>
      <input value={texto} onChange={(e) => setTexto(e.target.value)}
             maxLength={30} placeholder="Sorpréndeme" />
      <button disabled={enviando}>{enviando ? "Ardiendo..." : "Soltar"}</button>
      {error && <p>{error}</p>}
    </form>
  );
}