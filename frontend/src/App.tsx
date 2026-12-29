import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { worlds, Icon, travelDuration, isMadridNight, RobotArt, Portal } from './Arte'
import { PLANOS } from './api'
import { usePartida } from './usePartida'
import Sala from './Sala'
import Historia from './Historia'

export default function App() {
  const [realm, setRealm] = useState(1)
  const [travel, setTravel] = useState<{ from: number; direction: number } | null>(null)
  const [night, setNight] = useState(() => isMadridNight())
  const [multi, setMulti] = useState(false)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const wheel = useRef({ total: 0, time: 0, lock: 0 })
  const help = useRef<HTMLDialogElement>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const moveFocus = useRef(false)
  const partida = usePartida(PLANOS[realm])
  const { fase } = partida
  const world = worlds[realm]
  const sceneSky = realm === 1 ? (night ? '#213952' : '#82b7b6') : world.shade
  const sceneBase = realm === 1 ? (night ? '#1b3935' : '#3b643c') : realm === 0 ? '#e3edff' : world.ground

  function navigate(next: number) {
    if (next < 0 || next > 2 || next === realm) return
    setTravel(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? null : { from: realm, direction: next < realm ? 1 : -1 })
    moveFocus.current = true
    setRealm(next)
    partida.volver()
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'auto' })
  }

  function jugar() {
    moveFocus.current = true
    partida.empezar()
  }

  function alMenu() {
    moveFocus.current = true
    partida.volver()
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    partida.enviar()
  }

  useEffect(() => {
    const update = () => setNight(isMadridNight())
    const timer = window.setInterval(update, 15_000)
    window.addEventListener('focus', update)
    return () => { window.clearInterval(timer); window.removeEventListener('focus', update) }
  }, [])

  useEffect(() => {
    if (!travel) return
    const timer = window.setTimeout(() => setTravel(null), travelDuration)
    return () => window.clearTimeout(timer)
  }, [travel])

  useEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    if (fase === 'ronda') field.current?.focus({ preventScroll: true })
    else heading.current?.focus({ preventScroll: true })
  }, [fase, realm])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (help.current?.open || event.altKey || event.ctrlKey || event.metaKey || (event.target instanceof HTMLElement && event.target.closest('input,textarea,[contenteditable]'))) return
      if (event.repeat || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return
      event.preventDefault()
      navigate(realm + (event.key === 'ArrowUp' ? -1 : 1))
    }
    function onWheel(event: WheelEvent) {
      if (help.current?.open || event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      const target = event.target instanceof Element ? event.target : null
      if (target?.closest('textarea, blockquote')) return
      const overArt = target?.closest('[data-realm-gesture]')
      if (document.documentElement.scrollHeight > window.innerHeight + 2 && !overArt) return
      const next = realm + (event.deltaY < 0 ? -1 : 1)
      if (next < 0 || next > 2 || !event.deltaY) return
      if (overArt && event.cancelable) event.preventDefault()
      const now = Date.now()
      const value = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 100 : 1)
      if (now < wheel.current.lock) { wheel.current.lock = now + 230; return }
      if (now - wheel.current.time > 220 || Math.sign(wheel.current.total) !== Math.sign(value)) wheel.current.total = 0
      wheel.current.time = now
      wheel.current.total += value
      if (Math.abs(wheel.current.total) < 45) return
      wheel.current.total = 0
      wheel.current.lock = now + 550
      navigate(next)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('wheel', onWheel, { passive: false })
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('wheel', onWheel) }
  })

  return (
    <div style={{ '--accent': world.color, '--bright': world.bright, '--scene-base': sceneBase } as CSSProperties} className="relative isolate flex min-h-dvh flex-col text-[#fff2df] [--art-height:clamp(215px,44dvh,360px)] [--art-top:calc(var(--portal-size)+1rem+max(.65rem,env(safe-area-inset-top)))] [--portal-size:88px] md:[--art-top:68px] md:[--portal-size:104px]">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden transition-colors duration-700" style={{ backgroundColor: sceneSky }}>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_28%_12%,#fff5be32,transparent_66%)]"/>
        <div className="absolute inset-x-0 top-[calc(var(--art-height)+var(--art-top)+27px)] bottom-0 bg-[var(--scene-base)] md:hidden"/>
        {travel && <RobotArt key={travel.from} realm={travel.from} night={night} travel="depart" direction={travel.direction}/>}
        <RobotArt key={realm} realm={realm} night={night} travel={travel ? 'arrive' : undefined} direction={travel?.direction}/>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#100f188c,transparent_118px,transparent_calc(var(--art-height)+var(--art-top)-22px),#141513eb_calc(var(--art-height)+var(--art-top)+8px),#141513f7)] md:bg-[linear-gradient(90deg,transparent_46%,#15121840_50%,#151218df_56%,#151218ed_100%)]"/>
      </div>
      <header className="relative">
        <div className="mx-auto flex min-h-[var(--art-top)] max-w-[1600px] items-center justify-end px-3 sm:px-8 lg:px-12">
          <button type="button" onClick={() => help.current?.showModal()} aria-label="Cómo jugar" className="grid size-11 cursor-pointer place-items-center rounded-full border border-white/30 bg-[#191613]/95 text-[#fff0df] hover:border-[#ffce90]"><Icon name="info" size={19}/></button>
        </div>
      </header>

      <nav aria-label="Reinos">
        {realm === 0 && <Portal target={1} position="bottom" go={() => navigate(1)}/>}
        {realm === 1 && <>
          <Portal target={0} position="top" go={() => navigate(0)}/>
          <Portal target={2} position="bottom" go={() => navigate(2)}/>
        </>}
        {realm === 2 && <Portal target={1} position="top" go={() => navigate(1)}/>}
      </nav>

      <main className="flex w-full grow flex-col">
        <section aria-labelledby="realm-title" className="grid grow md:grid-cols-[55%_45%]">
          <div
            data-realm-gesture
            className="relative h-[var(--art-height)] [touch-action:none] md:h-full"
            onTouchStart={event => { const point = event.touches[0]; touch.current = event.touches.length === 1 && point ? { x: point.clientX, y: point.clientY } : null }}
            onTouchCancel={() => { touch.current = null }}
            onTouchEnd={event => {
              const first = touch.current
              const last = event.changedTouches[0]
              touch.current = null
              if (!first || !last) return
              const dy = last.clientY - first.y
              if (Math.abs(dy) > 44 && Math.abs(dy) > Math.abs(last.clientX - first.x) * 1.25) navigate(realm + (dy < 0 ? -1 : 1))
            }}
          />

          <div className="relative flex w-full max-w-[610px] min-w-0 flex-col justify-center px-6 pt-4 pb-[calc(var(--portal-size)+1rem+max(.8rem,env(safe-area-inset-bottom)))] sm:px-10 md:pt-8 md:pr-10 md:pb-26 md:pl-4 lg:pr-14 lg:pl-8">
            <div className="mb-2 flex min-h-11 flex-wrap items-center gap-x-4 text-sm text-[var(--bright)]">
              <span className="font-bold">{world.name}{realm === 0 && <span className="ml-2 font-normal text-[#f0e5da]">· God is AI</span>}</span>
            </div>
            {fase === 'menu' ? <>
              <h1 id="realm-title" ref={heading} tabIndex={-1} className="font-serif text-[clamp(2.65rem,11vw,4.45rem)] leading-[.98] font-bold tracking-[-.055em] [text-shadow:0_2px_20px_#171210] md:text-[clamp(3rem,5.9vw,6.25rem)]">{world.title}</h1>
              <p className="mt-4 max-w-[39ch] text-base leading-relaxed text-[#f0e5da] [text-shadow:0_1px_6px_#111]">{world.description}</p>
              <p className="mt-4 text-sm text-[#f0e5da]">{world.rule}</p>
              <button type="button" onClick={jugar} className="mt-5 flex min-h-13 w-full cursor-pointer items-center gap-2 rounded-full bg-[var(--bright)] px-5 text-base font-bold text-[#211411] transition-colors hover:bg-[#fff2de] sm:max-w-[240px]"><Icon name="play" size={18}/> Jugar <span className="ml-auto"><Icon name="right" size={19}/></span></button>
              <button type="button" onClick={() => setMulti(true)} className="mt-3 min-h-11 w-full cursor-pointer rounded-full border border-white/40 px-5 font-bold sm:max-w-[240px]">Multijugador</button>
            </> : fase === 'ronda' ? <>
              <h1 id="realm-title" className="text-3xl leading-tight font-black tracking-tight sm:text-4xl">Turno {partida.turno}/{partida.total}<span className="text-[var(--accent)]">.</span></h1>
              <p className="mt-2 text-base leading-relaxed text-[#dac9bd]">{partida.enunciado ?? (partida.error ? '' : 'Cargando…')}</p>
              <form className="mt-3" onSubmit={submit}>
                <label htmlFor="answer" className="block font-mono text-sm text-[var(--bright)]">{world.label}</label>
                <textarea ref={field} id="answer" value={partida.respuesta} maxLength={realm === 2 ? 30 : 240} rows={2} onChange={event => partida.escribir(event.target.value)} placeholder="Escribe tu respuesta…" className="mt-2 w-full resize-y rounded-lg border border-[#755a4b] bg-[#161211] p-3 text-base text-[#f5e9dc] placeholder:text-[#bba89a]"/>
                <p className="mt-1 text-sm text-[#d0b9a8]">{world.rule}</p>
                {partida.error && <p role="alert" className="mt-2 text-sm text-[#ffb5a0]">{partida.error}</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" onClick={alMenu} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-[#755a4b] px-3 text-sm hover:border-[var(--bright)]"><Icon name="back" size={16}/> Volver</button>
                  <button type="submit" disabled={partida.enviando || !partida.enunciado} className="min-h-11 flex-1 cursor-pointer rounded-lg bg-[var(--accent)] px-4 text-sm font-black text-[#211411] hover:bg-[var(--bright)] disabled:opacity-60">{partida.enviando ? 'Juzgando…' : world.action}</button>
                </div>
              </form>
            </> : <>
              <h1 id="realm-title" ref={heading} tabIndex={-1} className="text-3xl leading-tight font-black tracking-tight sm:text-4xl">Veredicto<span className="text-[var(--accent)]">.</span></h1>
              <ul className="mt-3 space-y-2 text-base leading-relaxed text-[#dac9bd]">
                  {partida.notas.map((nota, i) => nota.historia
                  ? <Historia key={i} capitulos={nota.historia} estado={nota.estado} puntos={nota.puntos}/>
                  : <li key={i}><strong>{nota.estado} · {nota.puntos}/100</strong> — {nota.veredicto}</li>)}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={alMenu} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-[#755a4b] px-3 text-sm hover:border-[var(--bright)]"><Icon name="back" size={16}/> Al menú</button>
                <button type="button" onClick={jugar} className="flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-sm font-black text-[#211411] hover:bg-[var(--bright)]">Jugar otra vez <Icon name="right" size={16}/></button>
              </div>
            </>}
          </div>
        </section>
      </main>

      {multi && <Sala plano={PLANOS[realm]} onClose={() => setMulti(false)}/>}

      <dialog ref={help} aria-labelledby="help-title" className="fixed inset-0 m-auto max-h-[90dvh] w-[min(92vw,490px)] overflow-auto rounded-xl border border-[#9c6649] bg-[#211815] p-5 text-[#f5e9dc] backdrop:bg-black/75 sm:p-7">
        <div className="flex items-center justify-between gap-3"><h2 id="help-title" className="text-3xl font-black tracking-tight">Cómo jugar</h2><button autoFocus onClick={() => help.current?.close()} aria-label="Cerrar ayuda" className="grid size-11 cursor-pointer place-items-center rounded-md border border-[#755a4b] hover:border-[#ff9a64]"><Icon name="close"/></button></div>
        <p className="mt-3 text-base leading-relaxed text-[#dac9bd]">Desde Tierra, toca la aureola para subir al Cielo o los cuernos para bajar al Infierno. La espada te devuelve a Tierra. También puedes deslizar sobre la ilustración, girar la rueda del ratón o usar las flechas del teclado.</p>
        <p className="mt-3 text-base leading-relaxed text-[#dac9bd]">Los veredictos se calculan con una IA. Si recargas la página, la partida vuelve a empezar.</p>
      </dialog>
    </div>
  )
}