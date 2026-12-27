import { readFileSync } from "node:fs";

export const leerCatalogo = (nombre) =>
  JSON.parse(readFileSync(new URL(`../../resources/${nombre}.json`, import.meta.url), "utf8"));

export const hoy = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());

export const delDia = (lista, fecha) =>
  lista[Math.floor(Date.parse(fecha) / 86400000) % lista.length];