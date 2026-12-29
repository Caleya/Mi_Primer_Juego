export const PLANOS = ['CIELO', 'TIERRA', 'INFIERNO'] as const
export type Plano = (typeof PLANOS)[number]
export type Sesion = { nombre: string; token: string }

export function leerSesion(): Sesion | null {
  try { return JSON.parse(sessionStorage.getItem('sesion') ?? 'null') } catch { return null }
}

export function guardarSesion(sesion: Sesion | null) {
  if (sesion) sessionStorage.setItem('sesion', JSON.stringify(sesion))
  else sessionStorage.removeItem('sesion')
}

export async function api(ruta: string, cuerpo?: unknown) {
  const sesion = leerSesion()
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (sesion) {
    headers['x-usuario'] = encodeURIComponent(sesion.nombre)
    headers['x-token'] = sesion.token
  }
  const r = await fetch(ruta, cuerpo
    ? { method: 'POST', headers, body: JSON.stringify(cuerpo) }
    : { headers })
  const datos = await r.json().catch(() => ({}))
  if (!r.ok) {
    throw Object.assign(new Error(datos.error ?? 'El servidor no responde. ¿Está arrancado servidor.js?'), { status: r.status })
  }
  return datos
}