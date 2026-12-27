import { crear, unirse, consultar, actuar, ErrorSala } from "../src/main/js/sala/sala.js";

export default async function handler(req, res) {
  try {
    if (req.method === "GET")
      return res.status(200).json(await consultar(req.query));
    if (req.method !== "POST") return res.status(405).end();

    const datos = req.body ?? {};
    const operacion = { crear, unirse }[datos.accion] ?? actuar;
    res.status(200).json(await operacion(datos));
  } catch (e) {
    const conocido = e instanceof ErrorSala;
    if (!conocido) console.error(e.message);
    res.status(conocido ? e.status : 500)
      .json({ error: conocido ? e.message : "La sala ha explotado." });
  }
}