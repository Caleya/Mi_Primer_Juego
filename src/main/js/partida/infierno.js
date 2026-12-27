import { leerCatalogo } from "./comun.js";
import { evaluar } from "./aiJudge.js";

const catalogo = leerCatalogo("infierno");
const REGLAS = `Eres un Diablo que odia lo básico. Para cada elemento, comprueba si cumple la categoría y puntúa 0-100 por rareza. Lo inventado al vuelo (perro morado volador) es 0. Devuelve un resultado por elemento y en el mismo orden: {"resultados":[{"puntos":0,"npc":50,"veredicto":"máximo 12 palabras"}]}`;

export const mensajeError = "No molestes que juega mi Mallorca. Vuelve luego.";

function normalizar(texto) {
  return texto
    .normalize("NFC").toLowerCase().trim()
    .replaceAll("ñ", "\u0001")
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

function hash(s) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return h >>> 0;
}

export const reto = (fecha) =>
  Object.keys(catalogo)
    .sort((a, b) => hash(fecha + a) - hash(fecha + b))
    .slice(0, 5)
    .map((id) => ({ id, enunciado: catalogo[id].condicion }));

export async function juzgar(jugadas, escenarios) {
  const pendientes = [];

  const resultados = jugadas.map(({ escenarioId: id, respuesta }) => {
    const corta = respuesta.slice(0, 30);
    const clave = normalizar(corta);
    const r = { id, puntos: 0, rarezaNpc: null, estado: "NO_CUELA" };

    if (!/\p{L}/u.test(clave) || clave.split(" ").length > 3)
      return { ...r, veredicto: "Eso no es una respuesta." };

    const hallada = diccionario.get(id).get(clave);
    if (hallada) {
      const [puntos, rarezaNpc, veredicto] = hallada;
      return { id, puntos, rarezaNpc, veredicto, estado: "VALIDO" };
    }

    const fallo = { ...r, puntos: 5, veredicto: "El Diablo no conoce eso." };
    const categoria = escenarios.find((e) => e.id === id).enunciado;
    pendientes.push({ resultado: fallo, dato: { categoria, respuesta: corta } });
    return fallo;
  });

  if (pendientes.length) {
    try {
      const notas = await evaluar(REGLAS, pendientes.map((p) => p.dato));
      pendientes.forEach(({ resultado }, i) => {
        const { puntos, npc, veredicto } = notas[i];
        Object.assign(resultado, {
          puntos, veredicto, rarezaNpc: npc,
          estado: puntos > 0 ? "VALIDO" : "NO_CUELA",
        });
      });
    } catch (e) {
      console.error(e.message); // se conservan los aciertos locales
    }
  }
  return resultados;
}