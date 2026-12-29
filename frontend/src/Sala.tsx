import { useEffect, useState } from 'react'
import { api, type Plano } from './api'

type SalaDatos = {
  codigo: string
  plano: Plano
  estado: string
  anfitrion: string
  yo: string
  jugadores: { id: string; apodo: string }[]
}

export default function Sala({ plano, onClose }: { plano: Plano; onClose: () => void }) {
  const [apodo, setApodo] = useState('')
  const [codigo, setCodigo] = useState('')
  const [token, setToken] = useState('')
  const [sala, setSala] = useState<SalaDatos | null>(null)
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState(false)

  async function pedir(cuerpo: object) {
    if (ocupado) return
    setOcupado(true)
    try {
      setError('')
      const r = await api('/api/sala', cuerpo)
      if (r.token) { setToken(r.token); setSala(r.sala) } else setSala(r)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setOcupado(false)
    }
  }

  const codigoSala = sala?.codigo

  useEffect(() => {
    if (!token || !codigoSala) return
    const t = window.setInterval(() => {
      api(`/api/sala?codigo=${encodeURIComponent(codigoSala)}&token=${encodeURIComponent(token)}`)
        .then(setSala)
        .catch(e => setError((e as Error).message))
    }, 2000)
    return () => window.clearInterval(t)
  }, [token, codigoSala])

  const boton = 'flex min-h-12 w-full items-center justify-center rounded-full bg-[#ffc08c] px-5 font-bold text-[#211411] hover:bg-[#fff3dd] disabled:cursor-not-allowed disabled:opacity-50'
  const campo = 'min-h-12 w-full rounded-xl border border-[#755a4b] bg-[#161211] px-4 text-[#fff2df] outline-none placeholder:text-[#bba89a] focus:border-[#ffc08c]'

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="room-title" onWheel={e => e.stopPropagation()} className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 text-[#fff2df] backdrop-blur-sm">
      <section className="my-auto w-full max-w-lg rounded-3xl border border-[#755d53] bg-[#211815] p-5 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#ffc08c]">Multijugador · {sala?.plano ?? plano}</p>
            <h2 id="room-title" className="mt-2 font-serif text-3xl font-bold">{sala ? 'Tu sala privada' : 'Crear o unirse'}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Cerrar sala" className="grid size-10 shrink-0 place-items-center rounded-full border border-white/25 text-xl hover:border-[#ffc08c]">×</button>
        </div>

        {!sala ? <>
          <p className="mt-3 text-sm leading-relaxed text-[#d9c8bd]">Crea una sala para invitar a otras personas o introduce el código que te hayan compartido.</p>
          <label className="mt-6 block text-sm font-bold" htmlFor="room-nickname">Tu apodo</label>
          <input id="room-nickname" className={`${campo} mt-2`} placeholder="Escribe tu apodo" maxLength={16} value={apodo} onChange={e => setApodo(e.target.value)} />
          <button type="button" disabled={!apodo.trim() || ocupado} className={`${boton} mt-3`} onClick={() => pedir({ accion: 'crear', plano, apodo: apodo.trim() })}>{ocupado ? 'Creando…' : 'Crear sala privada'}</button>
          <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-widest text-[#9e8980]"><span className="h-px flex-1 bg-white/15" /> o únete con código <span className="h-px flex-1 bg-white/15" /></div>
          <label className="block text-sm font-bold" htmlFor="room-code">Código de sala</label>
          <input id="room-code" className={`${campo} mt-2 font-mono uppercase tracking-widest`} placeholder="ABCD" maxLength={4} value={codigo} onChange={e => setCodigo(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} />
          <button type="button" disabled={!apodo.trim() || codigo.length !== 4 || ocupado} className={`${boton} mt-3 border border-white/25 bg-transparent text-[#fff2df] hover:border-[#ffc08c] hover:bg-[#332722]`} onClick={() => pedir({ accion: 'unirse', codigo, apodo: apodo.trim() })}>Unirme a la sala</button>
        </> : <>
          <div className="mt-5 rounded-2xl border border-white/10 bg-[#171314] p-4 text-center">
            <p className="text-xs uppercase tracking-widest text-[#bba89a]">Código para compartir</p>
            <p className="mt-2 font-mono text-4xl font-bold tracking-[.2em] text-[#ffc08c]">{sala.codigo}</p>
          </div>
          <div className="mt-5">
            <div className="mb-3 flex items-center justify-between"><h3 className="font-bold">Participantes</h3><span className="text-sm text-[#bba89a]">{sala.jugadores.length} conectados</span></div>
            <ul className="grid gap-2">{sala.jugadores.map(j => <li key={j.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-[#2b211e] px-4 py-3"><span className="font-semibold">{j.apodo}</span><span className="text-sm text-[#ffc08c]">{j.id === sala.anfitrion ? 'Anfitrión' : 'Jugador'}</span></li>)}</ul>
          </div>
          {sala.estado !== 'LOBBY' ? <p className="mt-4 rounded-xl bg-[#332722] p-3 text-sm">La partida ya ha empezado. Las rondas multijugador se habilitarán cuando esté conectada esa parte del juego.</p> : sala.yo === sala.anfitrion ? <button type="button" disabled={ocupado} className={`${boton} mt-5`} onClick={() => pedir({ accion: 'empezar', codigo: sala.codigo, token })}>{ocupado ? 'Iniciando…' : 'Empezar partida'}</button> : <p className="mt-5 text-center text-sm text-[#bba89a]">Esperando a que el anfitrión inicie la partida…</p>}
        </>}

        {error && <p role="alert" className="mt-4 rounded-xl border border-[#a94f46]/50 bg-[#4b2424]/40 p-3 text-sm text-[#ffb5a0]">{error}</p>}
        <button type="button" onClick={onClose} className="mt-5 min-h-10 w-full text-sm text-[#d9c8bd] underline underline-offset-4 hover:text-white">Cerrar</button>
      </section>
    </div>
  )
}
