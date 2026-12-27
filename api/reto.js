import { hoy, retoDelDia } from "../src/main/js/partida/infierno.js";
import { escenarioDelDia } from "../src/main/js/partida/escenarios.js";

export default function handler(req, res) {
  if (req.method !== "GET") return res.status(405).end();
  const fecha = hoy();
  const plano = req.query.plano ?? "INFIERNO";
  const escenarios =
    plano === "INFIERNO" ? retoDelDia(fecha) : [escenarioDelDia(plano, fecha)];
  if (!escenarios[0]) return res.status(400).end();
  res.status(200).json({ fecha, escenarios });
}