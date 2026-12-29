import { leerCatalogo, delDia } from "./comun.js";
import { evaluar } from "./aiJudge.js";

const catalogo = leerCatalogo("tierra");
const REGLAS = `Narras partidas de supervivencia en clave de humor negro. Inventa una historia en segunda persona que siga al pie de la letra el plan del jugador, con 3 a 6 capítulos de 1 o 2 frases cada uno. Los planes ingeniosos y viables suelen salir bien; los típicos o absurdos, mal. No reveles el desenlace antes del último capítulo. Si el jugador muere, la muerte es el último capítulo y no se cuenta nada después. Formato: {"resultados":[{"historia":["capítulo 1","capítulo 2","capítulo 3"],"final":"VIVO, HERIDO o MUERTO","puntos":0}]}`;

export const mensajeError = "Que trabaje otro que a mi me da la risa. Inténtalo en un rato.";
export const reto = (fecha) => [delDia(catalogo, fecha)];

export async function juzgar([jugada], [escenario]) {
  const [{ puntos, historia, final }] = await evaluar(REGLAS, [
    { situacion: escenario.enunciado, plan: jugada.respuesta.slice(0, 240) },
  ]);
  if (!Array.isArray(historia) || !historia.length || !["VIVO", "HERIDO", "MUERTO"].includes(final))
    throw new Error("La IA no ha devuelto una historia válida");

  return [{
    id: escenario.id, puntos, estado: final, veredicto: "",
    historia: historia.slice(0, 6).map((c) => String(c).slice(0, 300)),
  }];
}