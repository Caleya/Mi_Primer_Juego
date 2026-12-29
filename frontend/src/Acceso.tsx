import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { api, guardarSesion, leerSesion, type Sesion } from './api'

export default function Acceso({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(leerSesion)
  const [nombre, setNombre] = useState('')
  const [error, setError] = useState('')

  function cerrar(mensaje: string) {
    guardarSesion(null)
    setSesion(null)
    setError(mensaje)
  }

  // Señal de "sigo aquí" cada 15 segundos
  useEffect(() => {
    if (!sesion) return
    const latir = () => api('/api/sesion', { accion: 'latido', ...sesion })
      .catch(e => { if (e.status === 401) cerrar(e.message) })
    latir()
    const t = window.setInterval(latir, 15_000)
    return () => window.clearInterval(t)
  }, [sesion])

  async function entrar(event: FormEvent) {
    event.preventDefault()
    try {
      const nueva = await api('/api/sesion', { accion: 'entrar', nombre })
      guardarSesion(nueva)
      setError('')
      setSesion(nueva)
    } catch (e) {
      setError((e as Error).message)
    }
  }

  async function salir() {
    await api('/api/sesion', { accion: 'salir', ...sesion }).catch(() => {})
    cerrar('')
  }

  if (!sesion) return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[#171314] p-6 text-[#fff2df]">
      <h1 className="font-serif text-4xl font-bold">¿Quién eres?</h1>
      <form onSubmit={entrar} className="flex w-full max-w-xs flex-col gap-3">
        <input autoFocus aria-label="Tu nombre" placeholder="Tu nombre" maxLength={16} value={nombre} onChange={e => setNombre(e.target.value)} className="min-h-12 rounded-lg border border-[#755a4b] bg-[#161211] px-3"/>
        <button type="submit" className="min-h-12 cursor-pointer rounded-full bg-[#ff884b] font-bold text-[#211411]">Entrar</button>
      </form>
      {error && <p role="alert" className="text-[#ffb5a0]">{error}</p>}
    </main>
  )

  return <>
    {children}
    <button type="button" onClick={salir} className="fixed bottom-2 left-2 z-40 cursor-pointer rounded-full bg-[#191613] px-3 py-1 text-sm text-[#fff2df]">{sesion.nombre} · Salir</button>
  </>
}