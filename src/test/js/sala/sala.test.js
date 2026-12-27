import { test } from "node:test";
import assert from "node:assert/strict";
import { crear, unirse, actuar } from "../../../main/js/sala/sala.js";

const datos = new Map(); // Redis simulado
globalThis.fetch = async (_url, { body }) => {
  const [cmd, k, v, ...op] = JSON.parse(body);
  let result = null;
  if (cmd === "GET") result = datos.get(k) ?? null;
  if (cmd === "DEL") datos.delete(k);
  if (cmd === "SET" && !(op.includes("NX") && datos.has(k))) {
    datos.set(k, v);
    result = "OK";
  }
  return { ok: true, json: async () => ({ result }) };
};

test("crear, unirse y empezar una partida", async () => {
  const ana = await crear({ plano: "TIERRA", apodo: "Ana" });
  const codigo = ana.sala.codigo;
  await assert.rejects(actuar({ accion: "empezar", codigo, token: ana.token }), { status: 409 });

  const leo = await unirse({ codigo, apodo: "Leo" });
  assert.equal(leo.sala.jugadores.length, 2);
  assert.equal(leo.sala.jugadores[0].token, undefined);
  await assert.rejects(actuar({ accion: "empezar", codigo, token: leo.token }), { status: 403 });

  const sala = await actuar({ accion: "empezar", codigo, token: ana.token });
  assert.equal(sala.estado, "ELEGIR_TEMA");
});