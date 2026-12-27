import { useState } from "react";
import { useReto } from "../../hooks/useReto.js";

export default function Cielo() {
  const { reto, final, error, enviando, enviar } = useReto("CIELO");
  const [texto, setTexto] = useState("");

  if (final) {
    const r = final.resultados[0];
    return (
      <>
        <h2>{r.estado} · {r.puntos}/100</h2>
        <p>Vivienda asignada: {r.etiqueta}</p>
        <p>{r.veredicto}</p>
        <p>Racha: {final.racha}</p>
        <button onClick={() => navigator.clipboard.writeText(
          `☁️ Cielo ${final.fecha}: ${r.estado} (${r.etiqueta}) ${r.puntos}/100`)}>
          Copiar sentencia
        </button>
      </>
    );
  }
  if (!reto) return <p>{error || "Coja número y espere..."}</p>;

  const escenario = reto.escenarios[0];
  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      if (texto.trim()) enviar([{ escenarioId: escenario.id, respuesta: texto }]);
    }}>
      <p>Consta en su expediente: {escenario.enunciado}</p>
      <textarea value={texto} onChange={(e) => setTexto(e.target.value)}
                maxLength={240} rows={3} placeholder="Alegue lo que proceda" />
      <br />
      <button disabled={enviando}>{enviando ? "Sellando..." : "Presentar excusa"}</button>
      {error && <p>{error}</p>}
    </form>
  );
}