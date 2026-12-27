import { leerCatalogo, delDia } from "./comun.js";
import { evaluar } from "./aiJudge.js";

const catalogo = leerCatalogo("cielo");
const REGLAS = `Juzgas excusas en una ventanilla celestial burocrática. Puntúa 0-100 por caradura, originalidad y cinismo. Si pide perdón, máximo 20. Formato: {"resultados":[{"puntos":0,"veredicto":"frase ácida"}]}`;

export const mensajeError = "San Pedro ha salido a por un café (Es funcionario). Vuelve luego (O no).";
export const reto = (fecha) => [delDia(catalogo, fecha)];

export async function juzgar([jugada], [escenario]) {
  const [{ puntos, veredicto }] = await evaluar(REGLAS, [
    { pecado: escenario.enunciado, excusa: jugada.respuesta.slice(0, 240) },
  ]);
  const [estado, etiqueta] =
    puntos >= 70 ? ["ABSUELTO", "Chalet"] :
    puntos >= 40 ? ["PRÓRROGA", "Pisito"] : ["CONDENADO", "Chabola"];
  return [{ id: escenario.id, puntos, veredicto, estado, etiqueta }];
}