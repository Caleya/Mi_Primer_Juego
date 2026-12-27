import { useEffect, useState } from 'react'
import { api, type Plano } from './api'

type Sala = {
  codigo: string
  plano: Plano
  estado: string
  anfitrion: string
  yo: string
  jugadores: { id: string; apodo: string }[]
}

export default function Lobby({ plano, onClose }: { plano: Plano; onClose: () => void }) {
  const [piso] = useState(plano)
  const [apodo, setApodo] = useState('')
  const [codigo, setCodigo] = useState('')
  const [token, setToken] = useState('')
  const [sala, setSala] = useState<Sala | null>(null)
  const [error, setError] = useState('')

  async function pedir(cuerpo: object) {
    try {
      setError('')
      const r = await api('/api/sala', cuerpo)
      if (r.token) { setToken(r.token); setSala(r.sala) } else setSala(r)
    } catch (e) {
      setError((e as Error).message)
    }
  }

  const codigoSala = sala?.codigo

  useEffect(() => {
    if (!token || !codigoSala) return
    const t = window.setInterval(() => {
      api(`/api/sala?codigo=${codigoSala}&token=${token}`)
        .then(setSala)
        .catch(e => setError(e.message))
    }, 2000)
    return () => window.clearInterval(t)
  }, [token, codigoSala])

  const boton = 'min-h-11 w-56 rounded-lg bg-[#ff884b] px-4 font-bold text-[#211411]'
  const campo = 'min-h-11 w-56 rounded-lg border border-[#755a4b] bg-[#161211] px-3'

  return (
    <div onWheel={e => e.stopPropagation()} className="fixed inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-[#211815] p-6 text-[#fff2df]">
      <h2 className="text-3xl font-black">Multijugador · {sala?.plano ?? piso}</h2>
      {!sala ? <>
        <input className={campo} placeholder="Apodo" maxLength={16} value={apodo} onChange={e => setApodo(e.target.value)}/>
        <button type="button" className={boton} onClick={() => pedir({ accion: 'crear', plano: piso, apodo })}>Crear sala</button>
        <input className={campo} placeholder="Código" maxLength={4} value={codigo} onChange={e => setCodigo(e.target.value.toUpperCase())}/>
        <button type="button" className={boton} onClick={() => pedir({ accion: 'unirse', codigo, apodo })}>Unirse</button>
      </> : <>
        <p className="font-mono text-4xl">{sala.codigo}</p>
        <ul>{sala.jugadores.map(j => <li key={j.id}>{j.apodo}{j.id === sala.anfitrion && ' 👑'}</li>)}</ul>
        {sala.estado !== 'LOBBY'
          ? <p>Partida empezada. Las rondas llegan en la parte 2.</p>
          : sala.yo === sala.anfitrion && <button type="button" className={boton} onClick={() => pedir({ accion: 'empezar', codigo: sala.codigo, token })}>Empezar</button>}
      </>}
      {error && <p role="alert" className="text-[#ffb5a0]">{error}</p>}
      <button type="button" onClick={onClose} className="underline">Cerrar</button>
    </div>
  )
}