import { leerCatalogo, delDia } from "./comun.js";
import { evaluar } from "./aiJudge.js";

const catalogo = leerCatalogo("tierra");
const REGLAS = `Juzgas planes de supervivencia. Puntúa 0-100 por viabilidad y rareza; lo típico puntúa bajo. Formato: {"resultados":[{"puntos":0,"veredicto":"narración de 2 frases como máximo"}]}`;

export const mensajeError = "Que trabaje otro que a mi me da la risa. Inténtalo en un rato.";
export const reto = (fecha) => [delDia(catalogo, fecha)];

export async function juzgar([jugada], [escenario]) {
  const [{ puntos, veredicto }] = await evaluar(REGLAS, [
    { situacion: escenario.enunciado, plan: jugada.respuesta.slice(0, 240) },
  ]);
  const estado = puntos >= 70 ? "VIVO" : puntos >= 40 ? "HERIDO" : "MUERTO";
  return [{ id: escenario.id, puntos, veredicto, estado }];
}