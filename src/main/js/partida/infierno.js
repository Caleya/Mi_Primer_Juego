import { readFileSync } from "node:fs";

const catalogo = JSON.parse(
  readFileSync(new URL("../../resources/infierno.json", import.meta.url), "utf8")
);

export function normalizar(texto) {
  return texto
    .normalize("NFC").toLowerCase().trim()
    .replaceAll("ñ", "\u0001")               // protege la ñ
    .normalize("NFD").replace(/\p{M}/gu, "")
    .replaceAll("\u0001", "ñ")
    .replace(/\s+/g, " ")
    .replace(/^(el|la|los|las|un|una|unos|unas) /, "");
}

const diccionario = new Map(
  Object.entries(catalogo).map(([id, c]) => [
    id,
    new Map(Object.entries(c.respuestas).map(([k, v]) => [normalizar(k), v])),
  ])
);

export const hoy = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());

function hash(s) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return h >>> 0;
}

export function retoDelDia(fecha = hoy()) {
  return Object.keys(catalogo)
    .sort((a, b) => hash(fecha + a) - hash(fecha + b))
    .slice(0, 5)
    .map((id) => ({ id, enunciado: catalogo[id].condicion }));
}

export function juzgar({ escenarioId, respuesta }) {
  const clave = normalizar(String(respuesta).slice(0, 30));
  const base = { id: escenarioId, rarezaNpc: null, estado: "NO_CUELA" };

  if (!/\p{L}/u.test(clave) || clave.split(" ").length > 3)
    return { ...base, puntos: 0, veredicto: "Eso no es una respuesta." };

  const hallada = diccionario.get(escenarioId).get(clave);
  if (!hallada)
    return { ...base, puntos: 5, veredicto: "El Diablo no conoce eso.", pendiente: true };

  const [puntos, rarezaNpc, veredicto] = hallada;
  return { id: escenarioId, estado: "VALIDO", puntos, rarezaNpc, veredicto };
}