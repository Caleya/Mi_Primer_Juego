import { createServer } from "node:http";
import sala from "./api/sala.js";
import reto from "./api/reto.js";
import juzgar from "./api/juzgar.js";
import sesion from "./api/sesion.js";

const rutas = { "/api/sala": sala, "/api/reto": reto, "/api/juzgar": juzgar, "/api/sesion": sesion };

createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  res.status = (codigo) => { res.statusCode = codigo; return res; };
  res.json = (datos) => {
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(datos));
  };
  const ruta = rutas[url.pathname];
  if (!ruta) return res.status(404).end();

  let cuerpo = "";
  for await (const trozo of req) {
    cuerpo += trozo;
    if (cuerpo.length > 10000) return res.status(413).end();
  }
  req.query = Object.fromEntries(url.searchParams);
  try { req.body = cuerpo ? JSON.parse(cuerpo) : {}; }
  catch { return res.status(400).end(); }
  await ruta(req, res);
}).listen(3000, () => console.log("API en http://localhost:3000"));