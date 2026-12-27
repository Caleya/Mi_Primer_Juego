export function leer(clave) {
  try { return JSON.parse(localStorage.getItem(clave)); } catch { return null; }
}
export function guardar(clave, valor) {
  try { localStorage.setItem(clave, JSON.stringify(valor)); } catch {}
}