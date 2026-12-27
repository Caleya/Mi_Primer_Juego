import { useEffect, useState } from "react";
import { leer, guardar } from "../../services/memoria.js";

export default function Infierno() {
  const [reto, setReto] = useState(null);
  const [jugadas, setJugadas] = useState([]);
  const [texto, setTexto] = useState("");
  const [final, setFinal] = useState(null);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    fetch("/api/reto")
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((data) => {
        setReto(data);
        const previo = leer("infierno");
        if (previo?.fecha === data.fecha) setFinal(previo);
      })
      .catch(() => setError("El Infierno está cerrado. Recarga en un rato."));
  }, []);

  async function responder(e) {
    e.preventDefault();
    if (!texto.trim() || enviando) return;

    const nuevas = [
      ...jugadas.slice(0, 4),
      { escenarioId: reto.escenarios[Math.min(jugadas.length, 4)].id, respuesta: texto },
    ];
    if (nuevas.length < 5) { setJugadas(nuevas); setTexto(""); return; }

    setEnviando(true);
    setError("");
    try {
      const r = await fetch("/api/juzgar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fecha: reto.fecha, jugadas: nuevas }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);

      const previo = leer("infierno");
      const ayer = new Date(Date.parse(reto.fecha) - 86400000).toISOString().slice(0, 10);
      const resultado = {
        fecha: reto.fecha,
        racha: previo?.fecha === ayer ? previo.racha + 1 : 1,
        resultados: data.resultados,
      };
      guardar("infierno", resultado);
      setFinal(resultado);
    } catch (err) {
      setError(err.message || "El Diablo no contesta.");
    } finally {
      setEnviando(false);
    }
  }

  if (final) {
    const total = final.resultados.reduce((s, r) => s + r.puntos, 0);
    const resumen = `🔥 Infierno ${final.fecha}: ${total}/500 ` +
      final.resultados.map((r) => (r.puntos >= 70 ? "🟩" : r.puntos >= 30 ? "🟨" : "🟥")).join("");
    return (
      <>
        <h2>{total}/500 · Racha: {final.racha}</h2>
        {final.resultados.map((r) => (
          <p key={r.id}>
            <b>{r.puntos}</b> · {r.veredicto}
            {r.rarezaNpc !== null && ` (${r.rarezaNpc}% NPC)`}
          </p>
        ))}
        <button onClick={() => navigator.clipboard.writeText(resumen)}>Copiar resultado</button>
      </>
    );
  }

  if (!reto) return <p>{error || "Encendiendo calderas..."}</p>;

  const i = Math.min(jugadas.length, 4);
  return (
    <form onSubmit={responder}>
      <p>{i + 1}/5 · {reto.escenarios[i].enunciado}</p>
      <input value={texto} onChange={(e) => setTexto(e.target.value)}
             maxLength={30} placeholder="1 a 3 palabras" />
      <button disabled={enviando}>Enviar</button>
      {error && <p>{error}</p>}
    </form>
  );
}