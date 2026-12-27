import { hoy } from "../src/main/js/partida/comun.js";
import * as CIELO from "../src/main/js/partida/cielo.js";
import * as TIERRA from "../src/main/js/partida/tierra.js";
import * as INFIERNO from "../src/main/js/partida/infierno.js";

const PISOS = { CIELO, TIERRA, INFIERNO };

export default function handler(req, res) {
  if (req.method !== "GET") return res.status(405).end();
  const piso = PISOS[req.query.plano];
  if (!piso) return res.status(400).end();
  const fecha = hoy();
  res.status(200).json({ fecha, escenarios: piso.reto(fecha) });
}