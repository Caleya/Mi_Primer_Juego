import { readFileSync } from "node:fs";

const cargar = (url) => JSON.parse(readFileSync(url, "utf8"));
const catalogos = {
  CIELO: cargar(new URL("../../resources/cielo.json", import.meta.url)),
  TIERRA: cargar(new URL("../../resources/tierra.json", import.meta.url)),
};

export function escenarioDelDia(plano, fecha) {
  const lista = catalogos[plano];
  return lista?.[Math.floor(Date.parse(fecha) / 86400000) % lista.length];
}

export function estadoDe(plano, puntos) {
  if (plano === "CIELO")
    return puntos >= 70 ? "ABSUELTO · Chalet" : puntos >= 40 ? "PRÓRROGA · Pisito" : "CONDENADO · Chabola";
  return puntos >= 70 ? "VIVO" : puntos >= 40 ? "HERIDO" : "MUERTO";
}