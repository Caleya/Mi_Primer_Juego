import { randomUUID } from "node:crypto";
import { redis } from "../sala/redis.js";

const CADUCA = 120; // segundos sin señales para liberar el nombre

export class ErrorSesion extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
  }
}

function limpiar(nombre) {
  const limpio = String(nombre ?? "").normalize("NFC").trim();
  if (!/^[\p{L}\p{N}_ ]{3,16}$/u.test(limpio))
    throw new ErrorSesion(400, "El nombre debe tener de 3 a 16 letras o números.");
  return { nombre: limpio, id: limpio.toLowerCase() };
}

export async function entrar({ nombre }) {
  const u = limpiar(nombre);
  const token = randomUUID();
  // NX: solo se guarda si nadie está usando ese nombre ahora mismo
  if (!(await redis("SET", `sesion:${u.id}`, token, "NX", "EX", CADUCA)))
    throw new ErrorSesion(409, "Ese nombre está jugando ahora mismo. Usa otro o espera un minuto.");
  // La cuenta se crea la primera vez y no caduca
  await redis("SET", `cuenta:${u.id}`, JSON.stringify({ nombre: u.nombre, creada: new Date().toISOString() }), "NX");
  return { nombre: u.nombre, token };
}

export async function comprobar(nombre, token) {
  const { id } = limpiar(nombre);
  if (!token || (await redis("GET", `sesion:${id}`)) !== token)
    throw new ErrorSesion(401, "Tu sesión ha caducado. Vuelve a entrar.");
  return id;
}

export async function latido({ nombre, token }) {
  const id = await comprobar(nombre, token);
  await redis("EXPIRE", `sesion:${id}`, CADUCA);
  return { ok: true };
}

export async function salir({ nombre, token }) {
  const id = await comprobar(nombre, token);
  await redis("DEL", `sesion:${id}`);
  return { ok: true };
}

export const exigirSesion = (req) =>
  comprobar(decodeURIComponent(req.headers["x-usuario"] ?? ""), req.headers["x-token"]);