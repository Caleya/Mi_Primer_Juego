import { hoy, retoDelDia, juzgar } from "../src/main/js/partida/infierno.js";
import { escenarioDelDia, estadoDe } from "../src/main/js/partida/escenarios.js";
import { evaluar } from "../src/main/js/partida/aiJudge.js";

const visitas = new Map();
const fallo = (res, status, error) => res.status(status).json({ error });

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const ip = req.headers["x-forwarded-for"] ?? "local";
  const ahora = Date.now();
  const recientes = (visitas.get(ip) ?? []).filter((t) => ahora - t < 60000);
  if (recientes.length >= 10) return fallo(res, 429, "Demasiadas almas. Espera un minuto.");
  visitas.set(ip, [...recientes, ahora]);

  const { fecha, jugadas, plano = "INFIERNO" } = req.body ?? {};
  if (fecha !== hoy()) return fallo(res, 409, "El reto ha cambiado. Recarga.");
  if (!["CIELO", "TIERRA", "INFIERNO"].includes(plano) || !Array.isArray(jugadas))
    return fallo(res, 400, "Formulario mal rellenado.");

  const reto = plano === "INFIERNO" ? retoDelDia(fecha) : [escenarioDelDia(plano, fecha)];
  const validas =
    jugadas.length === reto.length &&
    reto.every((e) => jugadas.filter((j) => j?.escenarioId === e.id).length === 1) &&
    jugadas.every((j) => typeof j.respuesta === "string" && j.respuesta.trim());
  if (!validas) return fallo(res, 400, "Formulario mal rellenado.");

  if (plano !== "INFIERNO") {
    try {
      const [r] = await evaluar(plano, [
        { situacion: reto[0].enunciado, respuesta: jugadas[0].respuesta.slice(0, 240) },
      ]);
      return res.status(200).json({
        resultados: [{ id: reto[0].id, ...r, estado: estadoDe(plano, r.puntos) }],
      });
    } catch (e) {
      console.error(e.message);
      return fallo(res, 503, "La ventanilla está colapsada. Vuelve más tarde.");
    }
  }

  const resultados = jugadas.map(juzgar);
  const pendientes = resultados.flatMap((r, i) => (r.pendiente ? [i] : []));
  if (pendientes.length) {
    try {
      const notas = await evaluar(
        "INFIERNO",
        pendientes.map((i) => ({
          categoria: reto.find((e) => e.id === jugadas[i].escenarioId).enunciado,
          respuesta: jugadas[i].respuesta.slice(0, 30),
        }))
      );
      pendientes.forEach((i, n) => {
        const { puntos, npc, veredicto } = notas[n];
        Object.assign(resultados[i], {
          puntos, veredicto, rarezaNpc: npc,
          estado: puntos > 0 ? "VALIDO" : "NO_CUELA",
        });
      });
    } catch (e) {
      console.error(e.message); // se conservan los aciertos locales
    }
  }
  res.status(200).json({ resultados });
}