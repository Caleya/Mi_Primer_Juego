import { hoy } from "../src/main/js/partida/comun.js";
import * as CIELO from "../src/main/js/partida/cielo.js";
import * as TIERRA from "../src/main/js/partida/tierra.js";
import * as INFIERNO from "../src/main/js/partida/infierno.js";
import { exigirSesion } from "../src/main/js/inicioSesion/sesion.js";

const PISOS = { CIELO, TIERRA, INFIERNO };
const visitas = new Map();
const fallo = (res, status, error) => res.status(status).json({ error });

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  try { await exigirSesion(req); }
  catch (e) { return fallo(res, e.status ?? 500, e.message); }

  const ip = req.headers["x-forwarded-for"] ?? "local";
  const ahora = Date.now();
  const recientes = (visitas.get(ip) ?? []).filter((t) => ahora - t < 60000);
  if (recientes.length >= 10) return fallo(res, 429, "Demasiadas almas. Espera un minuto.");
  visitas.set(ip, [...recientes, ahora]);

  const { plano, fecha, jugadas } = req.body ?? {};
  if (fecha !== hoy()) return fallo(res, 409, "El reto ha cambiado. Recarga.");
  const piso = PISOS[plano];
  if (!piso || !Array.isArray(jugadas)) return fallo(res, 400, "Formulario mal rellenado.");

  const escenarios = piso.reto(fecha);
  const validas =
    jugadas.length === escenarios.length &&
    escenarios.every((e) => jugadas.filter((j) => j?.escenarioId === e.id).length === 1) &&
    jugadas.every((j) => typeof j.respuesta === "string" && j.respuesta.trim());
  if (!validas) return fallo(res, 400, "Formulario mal rellenado.");

  try {
    res.status(200).json({ resultados: await piso.juzgar(jugadas, escenarios) });
  } catch (e) {
    console.error(e.message);
    fallo(res, 503, piso.mensajeError);
  }
}