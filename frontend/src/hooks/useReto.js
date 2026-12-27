import { useEffect, useState } from "react";
import { leer, guardar } from "../services/memoria.js";

export function useReto(plano) {
  const [reto, setReto] = useState(null);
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
      .catch(() => setError("No hay conexión con este piso. Recarga."));
  }, [plano]);

  async function enviar(jugadas) {
    setEnviando(true);
    setError("");
    try {
      const r = await fetch("/api/juzgar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plano, fecha: reto.fecha, jugadas }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);

      const previo = leer(plano);
      const ayer = new Date(Date.parse(reto.fecha) - 86400000).toISOString().slice(0, 10);
      const resultado = {
        fecha: reto.fecha,
        racha: previo?.fecha === ayer ? (previo.racha ?? 0) + 1 : 1,
        resultados: data.resultados,
      };
      guardar(plano, resultado);
      setFinal(resultado);
    } catch (e) {
      setError(e.message);
    } finally {
      setEnviando(false);
    }
  }

  return { reto, final, error, enviando, enviar };
}