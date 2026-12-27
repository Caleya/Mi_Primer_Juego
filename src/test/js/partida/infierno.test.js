import { test } from "node:test";
import assert from "node:assert/strict";
import { juzgar } from "../../../main/js/partida/infierno.js";

// La IA se simula caída: ningún test llama a Cloudflare
globalThis.fetch = async () => ({ ok: false, status: 500 });

const probar = async (escenarioId, respuesta) => {
  const escenarios = [{ id: escenarioId, enunciado: "categoría de prueba" }];
  const [resultado] = await juzgar([{ escenarioId, respuesta }], escenarios);
  return resultado;
};

test("una respuesta del diccionario puntúa lo previsto", async () => {
  const r = await probar("animal", "perro");
  assert.equal(r.puntos, 2);
  assert.equal(r.estado, "VALIDO");
});

test("ignora mayúsculas, tildes, artículos y espacios", async () => {
  const r = await probar("animal", "  El   HURON ");
  assert.equal(r.puntos, 52);
});

test("la ñ no se convierte en n", async () => {
  const r = await probar("fiesta", "cunado borracho");
  assert.equal(r.estado, "NO_CUELA");
});

test("más de tres palabras puntúa 0", async () => {
  const r = await probar("animal", "un perro muy muy grande");
  assert.equal(r.puntos, 0);
});

test("si la IA falla, lo desconocido recibe 5 puntos", async () => {
  const r = await probar("animal", "ornitorrinco");
  assert.equal(r.puntos, 5);
});