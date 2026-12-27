export const PLANOS = ['CIELO', 'TIERRA', 'INFIERNO'] as const
export type Plano = (typeof PLANOS)[number]

export async function api(ruta: string, cuerpo?: unknown) {
  const r = await fetch(ruta, cuerpo ? {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo),
  } : undefined)
  const datos = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(datos.error ?? 'El servidor no responde. ¿Está arrancado servidor.js?')
  return datos
}