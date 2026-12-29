import { entrar, latido, salir, ErrorSesion } from "../src/main/js/inicioSesion/sesion.js";

const ACCIONES = { entrar, latido, salir };

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const datos = req.body ?? {};
  if (!Object.hasOwn(ACCIONES, datos.accion)) return res.status(400).json({ error: "Acción desconocida." });
  try {
    res.status(200).json(await ACCIONES[datos.accion](datos));
  } catch (e) {
    const conocido = e instanceof ErrorSesion;
    if (!conocido) console.error(e.message);
    res.status(conocido ? e.status : 500).json({ error: conocido ? e.message : "No se pudo iniciar sesión." });
  }
}