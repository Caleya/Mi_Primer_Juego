import { useState } from 'react'

const FINALES: Record<string, string> = { VIVO: '😎 Has sobrevivido', HERIDO: '🤕 Sobrevives, pero herido', MUERTO: '💀 Has muerto' }

export default function Historia({ capitulos, estado, puntos }: { capitulos: string[]; estado: string; puntos: number }) {
  const [vistos, setVistos] = useState(1)
  const terminada = vistos >= capitulos.length

  return (
    <li className="space-y-3" aria-live="polite">
      {capitulos.slice(0, vistos).map((texto, i) => <p key={i}>{texto}</p>)}
      {terminada
        ? <p className="text-xl font-black text-[var(--bright)]">{FINALES[estado]} · {puntos}/100</p>
        : <button type="button" onClick={() => setVistos(vistos + 1)} className="min-h-11 cursor-pointer rounded-lg border border-[#755a4b] px-4 font-bold">¿Y entonces?</button>}
    </li>
  )
}