import { randomUUID, randomInt } from "node:crypto";
import { redis } from "./redis.js";

const TTL = 3600;
const MAX_JUGADORES = 8;
const LETRAS = "ABCDEFGHJKLMNPQRSTUVWXYZ";

export class ErrorSala extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
  }
}

const clave = (codigo) => `sala:${codigo}`;

async function cargar(codigo) {
  const texto = await redis("GET", clave(codigo));
  if (!texto) throw new ErrorSala(404, "Esa sala no existe.");
  return JSON.parse(texto);
}

// Candado para que dos jugadores no se pisen al escribir a la vez
async function modificar(codigo, cambio) {
  const candado = `candado:${codigo}`;
  for (let i = 0; i < 15; i++) {
    if (await redis("SET", candado, "1", "NX", "PX", 3000)) {
      try {
        const sala = await cargar(codigo);
        cambio(sala);
        await redis("SET", clave(codigo), JSON.stringify(sala), "EX", TTL);
        return sala;
      } finally {
        await redis("DEL", candado);
      }
    }
    await new Promise((ok) => setTimeout(ok, 100));
  }
  throw new ErrorSala(503, "Sala ocupada. Inténtalo otra vez.");
}

function validarConfig({ rondas = 3, segundos = 60, puntuacion = "IA", temas = "JUGADORES" } = {}) {
  if (!Number.isInteger(rondas) || rondas < 1 || rondas > 8)
    throw new ErrorSala(400, "Las rondas van de 1 a 8.");
  if (![30, 60, 90].includes(segundos)) throw new ErrorSala(400, "Tiempo no válido.");
  if (!["IA", "VOTOS"].includes(puntuacion)) throw new ErrorSala(400, "Puntuación no válida.");
  if (!["JUGADORES", "PREDETERMINADOS"].includes(temas))
    throw new ErrorSala(400, "Tipo de tema no válido.");
  return { rondas, segundos, puntuacion, temas };
}

function nuevoJugador(apodo) {
  const nombre = String(apodo ?? "").trim().slice(0, 16);
  if (!nombre) throw new ErrorSala(400, "Ponte un apodo.");
  return { id: randomUUID().slice(0, 8), token: randomUUID(), apodo: nombre, puntos: 0 };
}

function jugadorDe(sala, token) {
  const jugador = sala.jugadores.find((j) => j.token === token);
  if (!jugador) throw new ErrorSala(403, "No estás en esta sala.");
  return jugador;
}

function exigirAnfitrion(sala, token) {
  if (jugadorDe(sala, token).id !== sala.anfitrion)
    throw new ErrorSala(403, "Solo el anfitrión puede hacer eso.");
}

function exigirLobby(sala) {
  if (sala.estado !== "LOBBY") throw new ErrorSala(409, "La partida ya ha empezado.");
}

// Lo que ve el cliente: nunca los tokens de los demás
export function vista(sala, token) {
  const yo = jugadorDe(sala, token).id;
  return { ...sala, yo, jugadores: sala.jugadores.map(({ token, ...publico }) => publico) };
}

export async function crear({ plano, apodo, config }) {
  if (!["CIELO", "TIERRA", "INFIERNO"].includes(plano))
    throw new ErrorSala(400, "Piso no válido.");
  const jugador = nuevoJugador(apodo);
  const sala = {
    plano, estado: "LOBBY", config: validarConfig(config),
    anfitrion: jugador.id, jugadores: [jugador],
  };

  for (let i = 0; i < 5; i++) {
    sala.codigo = Array.from({ length: 4 }, () => LETRAS[randomInt(LETRAS.length)]).join("");
    if (await redis("SET", clave(sala.codigo), JSON.stringify(sala), "NX", "EX", TTL))
      return { token: jugador.token, sala: vista(sala, jugador.token) };
  }
  throw new ErrorSala(503, "No quedan salas libres.");
}

export async function unirse({ codigo, apodo }) {
  const jugador = nuevoJugador(apodo);
  const sala = await modificar(codigo, (s) => {
    exigirLobby(s);
    if (s.jugadores.length >= MAX_JUGADORES) throw new ErrorSala(409, "Sala llena.");
    if (s.jugadores.some((j) => j.apodo.toLowerCase() === jugador.apodo.toLowerCase()))
      throw new ErrorSala(409, "Ese apodo ya está cogido.");
    s.jugadores.push(jugador);
  });
  return { token: jugador.token, sala: vista(sala, jugador.token) };
}

export async function consultar({ codigo, token }) {
  return vista(await cargar(codigo), token);
}

const ACCIONES = {
  configurar(sala, { token, config }) {
    exigirAnfitrion(sala, token);
    exigirLobby(sala);
    sala.config = validarConfig(config);
  },
  expulsar(sala, { token, jugador }) {
    exigirAnfitrion(sala, token);
    if (jugador === sala.anfitrion) throw new ErrorSala(400, "No puedes expulsarte.");
    sala.jugadores = sala.jugadores.filter((j) => j.id !== jugador);
  },
  empezar(sala, { token }) {
    exigirAnfitrion(sala, token);
    exigirLobby(sala);
    const minimo = sala.config.puntuacion === "VOTOS" ? 3 : 2;
    if (sala.jugadores.length < minimo)
      throw new ErrorSala(409, `Hacen falta al menos ${minimo} jugadores.`);
    sala.ronda = 1;
    sala.estado = sala.config.temas === "JUGADORES" ? "ELEGIR_TEMA" : "RESPONDER";
  },
};

export async function actuar(datos) {
  if (!Object.hasOwn(ACCIONES, datos.accion)) throw new ErrorSala(400, "Acción desconocida.");
  const sala = await modificar(datos.codigo, (s) => ACCIONES[datos.accion](s, datos));
  return vista(sala, datos.token);
}