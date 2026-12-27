import { useEffect, useState } from "react";
import { leer, guardar } from "../services/memoria.js";

export default function Juez({ plano }) {
  const [reto, setReto] = useState(null);
  const [texto, setTexto] = useState("");
  const [final, setFinal] = useState(null);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    fetch(`/api/reto?plano=${plano}`)
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((data) => {
        setReto(data);
        const previo = leer(plano);
        if (previo?.fecha === data.fecha) setFinal(previo);
      })
      .catch(() => setError("Cerrado por obras. Recarga en un rato."));
  }, [plano]);

  async function enviar(e) {
    e.preventDefault();
    if (!texto.trim()) return;
    setEnviando(true);
    setError("");
    try {
      const r = await fetch("/api/juzgar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plano, fecha: reto.fecha,
          jugadas: [{ escenarioId: reto.escenarios[0].id, respuesta: texto }],
        }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      const resultado = { fecha: reto.fecha, ...data.resultados[0] };
      guardar(plano, resultado);
      setFinal(resultado);
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  if (final)
    return (
      <>
        <h2>{final.estado} · {final.puntos}/100</h2>
        <p>{final.veredicto}</p>
        <button onClick={() => navigator.clipboard.writeText(
          `${plano} ${final.fecha}: ${final.estado} ${final.puntos}/100`)}>
          Copiar resultado
        </button>
      </>
    );

  if (!reto) return <p>{error || "Cargando..."}</p>;

  return (
    <form onSubmit={enviar}>
      <p>{reto.escenarios[0].enunciado}</p>
      <textarea value={texto} onChange={(e) => setTexto(e.target.value)}
                maxLength={240} rows={3} />
      <br />
      <button disabled={enviando}>{enviando ? "Juzgando..." : "Enviar"}</button>
      {error && <p>{error}</p>}
    </form>
  );
}