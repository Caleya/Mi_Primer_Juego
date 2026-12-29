import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'

const worlds = [
  {
    name: 'Cielo', title: 'Dios es IA??', id: 'HVN',
    color: '#a5c9ff', bright: '#d4e6ff', ground: '#263556', shade: '#55618c',
    description: 'Dios es una IA y tú estás en el banquillo. Defiéndete con lógica absurda y un cinismo impecable.',
    rule: '1–2 frases de defensa', action: 'Presentar mi defensa', label: 'DEFENSA',
    rounds: [
      { prompt: 'Te acusan de cambiar el descanso eterno por una suscripción mensual.', keys: /porque|lógica|si |entonces|pero|por tanto|de hecho/i },
      { prompt: 'El jurado quiere saber por qué le pusiste anuncios al libre albedrío.', keys: /porque|lógica|si |entonces|pero|por tanto|de hecho/i },
    ],
  },
  {
    name: 'Tierra', title: 'Inseguridad Social', id: 'TRR',
    color: '#ff884b', bright: '#ffc08c', ground: '#2b1913', shade: '#552d1e',
    description: 'El mundo se acabó. Tú todavía no. Improvisa un plan corto y convence a la IA de que vivir un día más es una opción razonable.',
    rule: 'Un plan corto', action: 'Enviar plan', label: 'PLAN DE SUPERVIVENCIA',
    rounds: [
      { prompt: 'Una tormenta de polvo se acerca. Tienes una cantimplora y un almacén abandonado a diez metros.', keys: /refugi|almacén|almacen|agua|cubrir|esper|cantimplora/i },
      { prompt: 'Amanece bajo cero. Tu robot tiene una manta y encuentra una estación vacía.', keys: /manta|estación|estacion|abrig|refugi|calor|cubrir/i },
      { prompt: 'Se apagan todas las luces del refugio. Quedan una linterna y un mapa del edificio.', keys: /linterna|mapa|salida|ahorr|luz|ruta/i },
    ],
  },
  {
    name: 'Infierno', title: 'mala mIA', id: 'HLL',
    color: '#fca0bc', bright: '#ffbed4', ground: '#321322', shade: '#521d38',
    description: 'Aquí lo normal está condenado. Responde con algo que encaje, que nadie más diría y que haga reír al diablo.',
    rule: '1–3 palabras · humor negro', action: 'Enviar rareza', label: 'RAREZA',
    rounds: [
      { prompt: 'Ponle un nombre inesperado a la cafetería del inframundo.', keys: /café|cafe|expreso|espresso|latte|taza|barista|moka|cortado/i },
      { prompt: 'Inventa un cargo para alguien que trabaja en el departamento de ultratumba.', keys: /jefe|becari|auditor|técnic|tecnic|gerente|director|conserje|contable|inspector/i },
    ],
  },
]

const injuries = ['Visor agrietado', 'Rodilla bloqueada', 'Batería dañada']

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    right: <><path d="M4 12h15"/><path d="m13 6 6 6-6 6"/></>,
    play: <path d="m8 5 12 7-12 7z"/>,
    cross: <path d="M9 4h6v5h5v6h-5v5H9v-5H4V9h5z"/>,
    info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/></>,
    heaven: <><ellipse cx="12" cy="12.5" rx="9" ry="4.5" transform="rotate(-12 12 12.5)"/><path d="M5 5v4M3 7h4m12 8v6m-3-3h6"/></>,
    hell: <path d="M12 18c-6 0-10-4-9-12 2 4 4 5 7 5a8 8 0 0 1-1 3h6a8 8 0 0 1-1-3c3 0 5-1 7-5 1 8-3 12-9 12Z" fill="currentColor" fillOpacity=".22"/>,
    sword: <><path d="m21 3-1 6-8.4 8.4-5-5L15 4z" fill="currentColor" fillOpacity=".22"/><path d="m10 14 7-7M5 11l8 8m-6.3-3.3-3.2 3.2a1.4 1.4 0 0 0 2 2l3.2-3.2"/></>,
    close: <path d="m6 6 12 12M18 6 6 18"/>,
    back: <><path d="M20 12H5"/><path d="m11 6-6 6 6 6"/></>,
  }
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">{paths[name]}</svg>
}

const travelDuration = 900
type Travel = 'arrive' | 'depart'

function isMadridNight(now = new Date()) {
  // Approximate solar elevation for Madrid (40.42° N, 3.70° W).
  const day = (Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - Date.UTC(now.getUTCFullYear(), 0, 1)) / 86_400_000 + 1
  const hour = now.getUTCHours() + now.getUTCMinutes() / 60
  const gamma = 2 * Math.PI / 365.2422 * (day - 1 + (hour - 12) / 24)
  const equation = 229.18 * (.000075 + .001868 * Math.cos(gamma) - .032077 * Math.sin(gamma) - .014615 * Math.cos(2 * gamma) - .040849 * Math.sin(2 * gamma))
  const declination = .006918 - .399912 * Math.cos(gamma) + .070257 * Math.sin(gamma) - .006758 * Math.cos(2 * gamma) + .000907 * Math.sin(2 * gamma) - .002697 * Math.cos(3 * gamma) + .00148 * Math.sin(3 * gamma)
  const rad = Math.PI / 180
  const angle = ((hour * 60 + equation - 4 * 3.70) / 4 - 180) * rad
  const elevation = Math.sin(40.42 * rad) * Math.sin(declination) + Math.cos(40.42 * rad) * Math.cos(declination) * Math.cos(angle)
  return elevation < Math.sin(-.833 * rad)
}

function sceneLayer(travel: Travel | undefined, offset: number, delay = 0, duration = 740) {
  if (!travel) return undefined
  return {
    '--scene-offset': `${offset}px`,
    animation: `realm-${travel} ${duration}ms cubic-bezier(.24,.72,.24,1) ${delay}ms both`,
  } as CSSProperties
}

function HeavenGate({ gold }: { gold: string }) {
  return (
    <g strokeLinejoin="round">
      <path d="M79 420V158Q300-47 521 158v262Z" fill="#292449" fillOpacity=".35" stroke="#432b23" strokeWidth="17"/>
      <path d="M81 420V153Q300-47 519 153v267M81 415h438" fill="none" stroke={gold} strokeWidth="10"/>
      <path d="M105 410V161Q300-10 495 161v249M107 375h386M107 388h386M299 70v344" fill="none" stroke={gold} strokeWidth="5"/>
      {Array.from({ length: 15 }, (_, i) => {
        const x = 118 + i * 26
        const y = 88 + ((x - 300) / 185) ** 2 * 68
        return <g key={x}><path d={`M${x} ${y + 8}V410`} stroke={gold} strokeWidth="4"/><path d={`m${x} ${y - 5} 5 10-5 9-5-9z`} fill="#ffe6a1"/></g>
      })}
      <path d="M104 196q96-93 196-28 100-65 196 28M104 216q96-93 196-28 100-65 196 28" fill="none" stroke={gold} strokeWidth="4"/>
      {[79, 521].map(x => <g key={x}><path d={`M${x} 152v267m-16-2h32m-30-265h28`} stroke={gold} strokeWidth="12"/><path d={`m${x} 123 12 16-12 13-12-13z`} fill="#ffe7a6" stroke="#a9682d" strokeWidth="2"/></g>)}
      <path d="m300 47 13 16-13 17-13-17z" fill="#fff2b8" stroke="#a9682d" strokeWidth="2"/>
    </g>
  )
}

function AngelWing({ paint }: { paint: string }) {
  return <>
    <path d="M238 348Q183 319 145 239 107 202 69 137c-8 65 8 109 37 140-18-7-32-19-45-31 9 50 35 82 75 107-20-4-31-8-43-17 25 56 82 84 148 68z" fill={paint}/>
    <path d="M81 189q33 58 78 91m-52 0q26 29 74 46m-45 26q27 20 71 25m-68-143q36 50 74 74" fill="none" stroke="#8a9dbb" strokeWidth="2.5" strokeLinecap="round"/>
  </>
}

function MeadowTree({ x, y, scale, night }: { x: number; y: number; scale: number; night: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} strokeLinejoin="round">
    <path d="M-9 3q9-26 4-57l-13-20 22 14 14-20-9 30q-3 27 7 53z" fill={night ? '#203f3c' : '#76583b'} stroke={night ? '#122b2b' : '#4c4934'} strokeWidth="2"/>
    <path d="M-49-55q-24-12-11-34 6-11 20-14 1-24 19-30 16-7 29 5 17-10 35 3 12 9 13 27 18 7 16 23-3 25-34 25-15 14-38 2-27 12-49-7z" fill={night ? '#27564e' : '#3d733e'}/>
    <path d="M-53-87q8-12 23-12 1-22 19-24 13-3 24 7 14-6 28 7 9 10 3 20-18-11-35 1-22-12-39 6-16 7-23-5z" fill={night ? '#3c6a5d' : '#82a95b'}/>
    <path d="M-43-67q20 8 35-4 16 10 32-1m-47-38 12-2m37 3 10 7" fill="none" stroke={night ? '#9dbfa2' : '#c9d984'} strokeOpacity=".54" strokeWidth="2" strokeLinecap="round"/>
  </g>
}

function RobotCharacter({ realm, paint }: { realm: number; paint: (name: string) => string }) {
  const angel = realm === 0
  const survivor = realm === 1
  const devil = realm === 2
  const smile = 'M216 277q72 35 173-6-6 37-76 48-76 9-97-42Z'
  const smileId = `smile-${worlds[realm].id}`
  return (
    <g stroke="#243436" strokeWidth="3" strokeLinejoin="round">
      {angel && <>
        <g stroke="#667899"><AngelWing paint={paint('white')}/><g transform="translate(602 0) scale(-1 1)"><AngelWing paint={paint('white')}/></g></g>
        <ellipse cx="299" cy="62" rx="72" ry="15" transform="rotate(-5 299 62)" fill="none" stroke="#ffe3a3" strokeWidth="6" filter={paint('glow')}/>
        <ellipse cx="299" cy="62" rx="72" ry="15" transform="rotate(-5 299 62)" fill="none" stroke="#fff5cd" strokeWidth="2"/>
      </>}
      {devil && <>
        <path d="M249 336q-45-9-78-45 6 42 31 64l-18 2q14 48 59 77 57-15 115 0 42-28 62-78l-17-2q25-24 31-63-44 36-82 45Z" fill="#722039" stroke="#3a192b"/>
        <path d="M380 432q58 14 95-36" fill="none" stroke="#df657a" strokeWidth="8" strokeLinecap="round"/>
        <path d="m461 396 28-29 2 39-13-14Z" fill="#ef8795" stroke="#712c41"/>
        <path d="M229 123q-49-9-62-63 33 31 89 39Zm125-28q49-6 77-48-6 62-48 80Z" fill={paint('costume')} stroke="#582234"/>
        <path d="M180 73q24 26 59 32m180-39q-17 28-49 39" fill="none" stroke="#ffd8bf" strokeOpacity=".53" strokeLinecap="round"/>
      </>}
      {survivor && <>
        <path d="M233 345q-32-4-43 13l-6 45q-2 19 19 20l33-7z" fill="#525f39" stroke="#333f2c"/>
        <path d="m191 378 25 3m-22-19 10-4" fill="none" stroke="#b4b87b" strokeWidth="2" strokeLinecap="round"/>
        <path d="m377 147 23-63m-9 26 12 1" fill="none" stroke="#465d5c" strokeWidth="4" strokeLinecap="round"/>
        <circle cx="401" cy="81" r="6" fill="#ffd9a3"/>
      </>}
      <path d="M251 414q-2 24-7 32l-22 7q-12 4-12 16h72q6-4 6-15l2-40m29 0 5 41q0 10 7 14h71q0-12-14-17l-18-6-14-32" fill={paint('metal')}/>
      <path d="M215 463q30-3 66-2m53 0 61 2" fill="none" stroke="#ecffef" strokeOpacity=".48" strokeWidth="2" strokeLinecap="round"/>
      <path d={devil ? 'M231 359q-29 5-37 31l-25-7-9 16q30 22 50 12l25-23m134-31q37 3 45 40l1 22-21 7-17-28' : 'M234 351q-24 0-34 22l-15 47 21 10 21-27 13-29m129-22q30-1 42 25l9 40-22 13-17-27-14-29'} fill={paint('metal')}/>
      <path d="M229 356q12-15 50-20h52q42 5 53 23-4 52-22 65-57 19-114 0-17-15-19-68Z" fill={paint('metal')}/>
      <path d="M245 379q24-23 55-24l-16 12q-15 12-32 13Z" fill="#fffdf5" opacity=".38" stroke="none"/>
      <path d="M250 415q48 13 106 0" fill="none" stroke="#243436" strokeOpacity=".5" strokeWidth="2"/>
      {angel && <path d="M248 345q22-9 40-7l82 70-9 18-20 3-98-79Z" fill={paint('white')} stroke="#889ab4"/>}
      {survivor && <>
        <path d="M257 329q42 12 84-2l17 18-20 13q-40 11-78-6l-9-11Z" fill={paint('costume')} stroke="#744533"/>
        <path d="M342 344q22 1 38 24l-20-2-12 14-14-24Z" fill={paint('costume')} stroke="#744533"/>
      </>}
      {devil && <>
        <g transform="rotate(-11 169 390)" strokeLinecap="round">
          <path d="M169 452V194m-27-37v21q0 18 27 18t27-18v-21" fill="none" stroke="#541f2b" strokeWidth="13"/>
          <path d="M169 452V149m-27 8v21q0 18 27 18t27-18v-21" fill="none" stroke={paint('gold')} strokeWidth="7"/>
          <path d="m169 122 8 21-8 11-8-11zm-27 16 7 16-7 10-7-10zm54 0 7 16-7 10-7-10z" fill="#ffe8a3" stroke="#8e4e36" strokeWidth="2"/>
          <path d="M156 385q7-10 17-7 11 4 6 15l-7 8-16-5z" fill={paint('metal')}/>
        </g>
        <path d="M257 335q20 14 45 13 31-1 52-15l-15 27-36-10-34 13Z" fill={paint('costume')} stroke="#542134"/>
      </>}
      <path d="M275 303h58v37q-28 22-58 1Z" fill="#405356"/>
      <path d="M278 325q23 13 52 0m-51 7q22 13 50 0m-49 7q21 12 48 0" fill="none" stroke="#91aba9" strokeWidth="2" strokeOpacity=".8"/>
      <g transform="translate(45 0) scale(.85 1)">
      <path d="M206 249q22 18 88 16 61-2 99-22 4 49-15 69-29 33-76 32-55-1-79-35-15-19-17-60Z" fill={paint('metal')}/>
      {angel && <path d="M211 249q40 37 91 42 58-10 86-44 9 31-9 62-4 22-27 28-8 19-32 25l-15 22q-24-11-33-29-23-3-34-25-26-12-28-41-9-22 1-40Z" fill={paint('white')} stroke="#788ca7"/>}
      <defs><clipPath id={smileId}><path d={smile}/></clipPath></defs>
      <path d={smile} fill="#222831" stroke={angel ? '#677d98' : '#384447'}/>
      <g clipPath={`url(#${smileId})`}>
        <path d="M213 273q91 30 181-8l-3 22q-78 35-168 7Z" fill="#fffaea" stroke="none"/>
        <path d="M222 300q85 30 165-13l-6 27-64 24-76-14Z" fill="#ccd6d2" stroke="none"/>
        {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${224 + i * 15} 270l${(5 - i) * 1.1} 60`} fill="none" stroke="#596667" strokeWidth="1.1" opacity=".85"/>)}
      </g>
      <path d="M207 264q-6-62-10-107-4-67 34-84 27-14 64-13 57-1 83 29 26 27 24 80l-8 86q-10 26-89 32-71 5-98-23Z" fill={paint('metal')}/>
      <path d="M211 138q5-49 49-62 24-7 51-2l-8 15q-36 0-56 24-13 14-17 30Z" fill="#fff" fillOpacity=".61" stroke="none"/>
      <path d="M218 224l5 29q20 12 48 14" fill="none" stroke="#fff" strokeOpacity=".39" strokeWidth="3" strokeLinecap="round"/>
      <path d="M220 269q50 20 110 7 36-5 56-21" fill="none" stroke="#dceceb" strokeOpacity=".47" strokeWidth="2" strokeLinecap="round"/>
      {[
        { x: 238, y: 159, rx: 43, look: -3 },
        { x: 339, y: 156, rx: 49, look: -6 },
      ].map(({ x, y, rx, look }, i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <ellipse rx={rx + 3} ry="49" fill="#405457"/>
          <ellipse rx={rx - 1} cy="-1" ry="44" fill={paint('eye')} stroke="#18282e" strokeWidth="2"/>
          <ellipse cx={look} cy="4" rx="17" ry="19" fill={devil ? '#581e32' : '#25343a'} stroke="none"/>
          <circle cx={look - 5} cy="9" r="3.1" fill="#fcfff5" stroke="none" opacity=".88"/>
          <path d={`M${-rx + 2} -1a${rx - 2} 43 0 0 1 ${rx * 2 - 4} 0Q0 ${devil ? (i === 0 ? 20 : 18) : -12} ${-rx + 2} -1Z`} fill={paint('metal')} stroke="#42575b" strokeWidth="2.4" transform={devil ? `rotate(${i === 0 ? 9 : -9})` : undefined}/>
          <path d="M-28-21q10-15 26-17" fill="none" stroke="#fff" strokeOpacity=".64" strokeWidth="3.5" strokeLinecap="round"/>
          <path d={`M${-rx + 11} 23q${rx - 11} 25 ${rx * 2 - 22} 0`} fill="none" stroke="#c3dbd9" strokeOpacity=".55" strokeWidth="2" strokeLinecap="round"/>
        </g>
      ))}
      {survivor && <>
        <g transform="rotate(9 248 303)" strokeLinejoin="round">
          <path d="M178 296h68q8 6 0 13h-68q-7-6 0-13Z" fill="#79462d" stroke="#382d28" strokeWidth="2"/>
          <path d="M186 299h53" stroke="#bc8560" strokeWidth="1.8" strokeLinecap="round"/>
          <path d="M202 296h10v13h-10Z" fill="#e6b75e" stroke="#a2713e" strokeWidth="1.4"/>
          <path d="M175 297h6v11h-6q-5-5 0-11Z" fill="#f49a62" stroke="#b44c37" strokeWidth="1.8"/>
          <path d="M175 292q11-10 1-19t2-19q9-7 1-15" fill="none" stroke="#e5eee5" strokeWidth="3" strokeOpacity=".66" strokeLinecap="round"/>
        </g>
        <path d="M242 291l11 2-1 5-9-1Z" fill="#fffaea" stroke="#596667" strokeWidth="1"/>
        <path d="m243 307 9 1 1 5-8-2Z" fill="#ccd6d2" stroke="#596667" strokeWidth="1"/>
      </>}
      {angel && <>
        <path d="M299 267q-14-9-31 0-12 8-31 4 16 24 62 10 45 14 66-13-24 7-40-1-13-8-26 0Z" fill={paint('white')} stroke="#788ca7" strokeWidth="2"/>
        <path d="M250 311q7 19 22 24m7-20q7 34 25 49m18-45q-1 19-11 32m38-38q-4 15-15 22" fill="none" stroke="#8fa4c2" strokeWidth="2" strokeLinecap="round"/>
      </>}
      </g>
    </g>
  )
}

function RobotArt({ realm, night, travel, direction = 1 }: { realm: number; night: boolean; travel?: Travel; direction?: number }) {
  const world = worlds[realm]
  const shell = ['#a9bdcc', '#a9d2c9', '#d78ea6'][realm]
  const light = ['#e4f5ff', '#ddfff0', '#fff0e5'][realm]
  const shadow = ['#46546b', '#466867', '#663c58'][realm]
  const paint = (name: string) => `url(#${name}-${world.id})`
  return (
    <svg className="pointer-events-none absolute inset-0 size-full" role="img" aria-hidden={travel === 'depart' || undefined} aria-label={realm === 0 ? 'Robot con barba blanca y alas de ángel frente a una puerta dorada' : realm === 2 ? 'Robot diablo con cuernos, cola y tridente' : `Robot en un prado verde ${night ? 'bajo la luna' : 'iluminado por el sol'}`}>
      <defs>
        <linearGradient id={`sun-${world.id}`} x2="0" y2="1"><stop stopColor={world.bright}/><stop offset="1" stopColor={world.color} stopOpacity=".12"/></linearGradient>
        <radialGradient id={`metal-${world.id}`} cx=".32" cy=".32" r=".82" fx=".23" fy=".22"><stop stopColor={light}/><stop offset=".29" stopColor={light}/><stop offset=".58" stopColor={shell}/><stop offset="1" stopColor={shadow}/></radialGradient>
        <linearGradient id={`costume-${world.id}`} x1="0" y1="0" x2=".8" y2="1"><stop stopColor={world.bright}/><stop offset=".38" stopColor={realm === 2 ? '#ed6987' : '#db8450'}/><stop offset="1" stopColor={realm === 2 ? '#742842' : '#88472f'}/></linearGradient>
        <radialGradient id={`eye-${world.id}`} cx=".38" cy=".38" r=".7"><stop stopColor="#fffdf4"/><stop offset=".6" stopColor="#f8f9ed"/><stop offset="1" stopColor="#91a8af"/></radialGradient>
        <linearGradient id={`gold-${world.id}`} x2=".1" y2="1"><stop stopColor="#ffedab"/><stop offset=".36" stopColor="#dfa94f"/><stop offset=".58" stopColor="#ffde85"/><stop offset="1" stopColor="#ad692e"/></linearGradient>
        <linearGradient id={`white-${world.id}`} x2=".2" y2="1"><stop stopColor="#fffdf7"/><stop offset=".51" stopColor="#fff"/><stop offset="1" stopColor="#a8bcdd"/></linearGradient>
        <linearGradient id={`grass-${world.id}`} x2="0" y2="1"><stop stopColor={night ? '#335e49' : '#8fa956'}/><stop offset="1" stopColor={night ? '#1b3935' : '#3b643c'}/></linearGradient>
        <filter id={`grain-${world.id}`}><feTurbulence type="fractalNoise" baseFrequency=".83" numOctaves="3" stitchTiles="stitch"/></filter>
        <filter id={`glow-${world.id}`} x="-45%" y="-45%" width="190%" height="190%"><feGaussianBlur stdDeviation="5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <svg viewBox="0 0 600 510" preserveAspectRatio="none" className="h-[calc(var(--art-height)+var(--art-top)+28px)] w-full md:h-full">
        {realm !== 1 && <g style={sceneLayer(travel, direction * 210, travel === 'arrive' ? 105 : 0, 795)}>
          {realm === 0 ? <>
            <path d="M0 405q22-29 53-15 25-40 70-20 28-28 56-6 33-46 86-15 37-27 74 1 41-27 79 13 49-23 75 11 32-22 54 8 32-10 53 18v110H0z" fill="#9db2d4"/>
            <path d="M0 452q30-43 82-28 18-38 67-24 34-34 75-13 36-25 78-14 44-11 82 15 37-19 67 12 44-18 73 21 47-19 76 18v71H0z" fill={paint('white')}/>
            <path d="M0 481q40-27 88-9 24-24 70-16 46-22 88-4 55-20 107 1 44-19 91 1 49-3 76 15 49-15 80 9v32H0z" fill="#e3edff"/>
          </> : <g fill={world.ground} stroke={world.color} strokeOpacity=".24" strokeWidth="1">
            <path d="M0 365l49-15 33 11 29-20 35 5 23 19 45-7 53 42 107-29 39 4 25-24 33-5 34 19 52-22 43 9v158H0z"/>
            <path d="M0 419l83-14 31 12 58-9 33 24 103-3 53 13 75-27 46 6 46-19 72 18v90H0z"/>
            <path d="M0 465l63-13 74 4 49 19 63-5 65 13 64-17 71 1 61-10 90 12v41H0z"/>
          </g>}
        </g>}
        {realm === 1 && <g style={sceneLayer(travel, direction * 210, travel === 'arrive' ? 105 : 0, 795)}>
          <path d="M0 334Q70 266 161 302T331 313Q461 237 600 315V510H0Z" fill={night ? '#345554' : '#839e72'}/>
          <path d="M0 374q95-52 182-29t157-10q129-51 261-1v176H0Z" fill={night ? '#284b43' : '#698e50'}/>
          <path d="M0 393q73-35 157-14t151 4q116-46 292-4v131H0Z" fill={paint('grass')}/>
          <path d="M0 454q94-40 199-23t191-19q114-34 210-21M0 485q108-45 215-25t203-21q83-33 182-16" fill="none" stroke={night ? '#64836a' : '#c2c879'} strokeOpacity=".54" strokeWidth="1.5"/>
          <g fill="none" stroke={night ? '#659271' : '#d0d88a'} strokeWidth="1.2" strokeLinecap="round" opacity=".7">
            {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M${(i * 79 + 12) % 600} ${410 + (i * 31) % 94}l-3-6 4 4 3-5`}/>)}
          </g>
        </g>}
      </svg>
      <svg viewBox="0 0 600 510" preserveAspectRatio="xMinYMid meet" className="h-[var(--art-height)] w-[84%] translate-y-[var(--art-top)] sm:w-[74%] md:h-full md:w-[48%] md:translate-y-0">
      <g style={sceneLayer(travel, -direction * 360)}>
      {realm === 1 ? <>
        {night ? <>
          <circle cx="174" cy="137" r="85" fill="#d7edff" opacity=".08"/>
          <circle cx="174" cy="137" r="66" fill="#d7edff" opacity=".12"/>
          <path d="M193 87a53 53 0 1 0 30 70 53 53 0 0 1-30-70Z" fill="#fff5d7"/>
          <g fill="#e5efff">{[[75,95],[115,202],[318,78],[387,119],[435,89],[497,173],[544,95],[473,231],[282,139],[58,229]].map(([x,y], i) => <circle key={x} cx={x} cy={y} r={i % 3 === 0 ? 2.3 : 1.35}/>)}</g>
          <path d="M270 80v14m-7-7h14m209 24v16m-8-8h16" stroke="#e7f1ff" opacity=".75"/>
        </> : <>
          <circle cx="168" cy="135" r="92" fill="#fff1ad" opacity=".19"/>
          <circle cx="168" cy="135" r="73" fill="#fff3b9" opacity=".36"/>
          <circle cx="168" cy="135" r="53" fill="#fff3b6"/>
          <path d="M333 132q8-15 25-14 14-22 40-9 18-7 34 13 23-3 33 13zm110 72q9-12 22-11 11-18 31-10 21-5 33 16l22 5zM40 201q14-15 30-12 18-13 44-1l18 13z" fill="#eff7de" opacity=".57"/>
        </>}
      </> : <>
      <circle cx="300" cy="232" r="154" fill={paint('sun')} opacity={realm === 0 ? '.3' : '.58'}/>
      <g fill={world.color} opacity=".63"><circle cx="93" cy="272" r="3"/><circle cx="123" cy="124" r="2"/><circle cx="486" cy="109" r="2.5"/><circle cx="526" cy="226" r="2"/><circle cx="550" cy="311" r="2"/><circle cx="114" cy="351" r="1.8"/><circle cx="441" cy="83" r="1.7"/></g>
      </>}
      </g>
      {realm === 0 && <g style={sceneLayer(travel, -direction * 490, travel === 'arrive' ? 75 : 0, 825)}><HeavenGate gold={paint('gold')}/></g>}
      <g style={sceneLayer(travel, direction * 210, travel === 'arrive' ? 105 : 0, 795)}>
      <ellipse cx="304" cy="464" rx={realm === 0 ? 110 : 147} ry={realm === 0 ? 12 : 20} fill={realm === 0 ? '#637caa' : '#0c0908'} opacity={realm === 0 ? '.42' : '.77'}/>
      </g>
      {realm === 1 && <g style={sceneLayer(travel, -direction * 370, 0, 680)}>
        <MeadowTree x={117} y={405} scale={1.26} night={night}/>
        <MeadowTree x={504} y={394} scale={.98} night={night}/>
        <MeadowTree x={444} y={377} scale={.57} night={night}/>
      </g>}
      <g style={sceneLayer(travel, -direction * 460, travel === 'arrive' ? 125 : 0, 775)}>
        <RobotCharacter realm={realm} paint={paint}/>
      </g>
      </svg>
      {travel !== 'depart' && <rect width="100%" height="100%" filter={paint('grain')} opacity=".15" style={{ mixBlendMode: 'soft-light' }}/>}
    </svg>
  )
}

function Portal({ target, position, go }: { target: 0 | 1 | 2; position: 'top' | 'bottom'; go: () => void }) {
  const label = target === 1 ? 'Volver a Tierra' : `Ir a ${worlds[target].name}`
  return <button
    type="button" onClick={go} aria-label={label} title={label}
    className={`fixed left-1/2 z-20 grid size-[var(--portal-size)] -translate-x-1/2 cursor-pointer place-items-center rounded-full border-[3px] border-[#2d201c] text-[#271c19] shadow-[0_5px_22px_#120c1170] transition-colors hover:bg-[#fff6e6] focus-visible:outline-white [&>svg]:size-[68%] ${position === 'top' ? 'top-[max(.65rem,env(safe-area-inset-top))]' : 'bottom-[max(.8rem,env(safe-area-inset-bottom))]'} ${['bg-[#ffe6a6]', 'bg-[#dbe6ad]', 'bg-[#ffb29f]'][target]}`}
  >
    <Icon name={['heaven', 'sword', 'hell'][target]} size={38}/>
  </button>
}

export default function App() {
  const [realm, setRealm] = useState(1)
  const [travel, setTravel] = useState<{ from: number; direction: number } | null>(null)
  const [night, setNight] = useState(isMadridNight)
  const [hard, setHard] = useState(false)
  const [damage, setDamage] = useState(0)
  const [rounds, setRounds] = useState([0, 0, 0])
  const [oddities, setOddities] = useState<string[]>([])
  const [phase, setPhase] = useState<'menu' | 'round' | 'result'>('menu')
  const [answer, setAnswer] = useState('')
  const [result, setResult] = useState<{ pass: boolean; copy: string } | null>(null)
  const [error, setError] = useState('')
  const touch = useRef<{ x: number; y: number } | null>(null)
  const wheel = useRef({ total: 0, time: 0, lock: 0 })
  const help = useRef<HTMLDialogElement>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const moveFocus = useRef(false)
  const world = worlds[realm]
  const round = world.rounds[rounds[realm] % world.rounds.length]
  const planLimit = 40 - (hard ? damage * 8 : 0)
  const sceneSky = realm === 1 ? (night ? '#213952' : '#82b7b6') : world.shade
  const sceneBase = realm === 1 ? (night ? '#1b3935' : '#3b643c') : realm === 0 ? '#e3edff' : world.ground

  function navigate(next: number) {
    if (next < 0 || next > 2 || next === realm) return
    setTravel(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? null : { from: realm, direction: next < realm ? 1 : -1 })
    moveFocus.current = true
    setRealm(next)
    setPhase('menu')
    setAnswer('')
    setError('')
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'auto' })
  }

  function start() {
    moveFocus.current = true
    setError('')
    setAnswer('')
    setPhase('round')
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
    if (phase === 'round') field.current?.focus({ preventScroll: true })
    else heading.current?.focus({ preventScroll: true })
  }, [phase, realm])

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
  }, [realm])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = answer.trim()
    const words = text.match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu) ?? []
    const sentences = text.split(/[.!?]+/).filter(part => part.trim()).length
    if (!words.length) { setError('Escribe una respuesta antes de enviarla.'); return }
    if (realm === 0 && sentences > 2) { setError('El tribunal solo acepta una o dos frases.'); return }
    if (realm === 1 && words.length > planLimit) { setError(`Resume tu plan en ${planLimit} palabras o menos.`); return }
    if (realm === 2 && words.length > 3) { setError('El diablo solo acepta de una a tres palabras.'); return }
    const oddity = words.join(' ').toLocaleLowerCase('es').normalize('NFD').replace(/\p{M}/gu, '')
    const repeated = realm === 2 && oddities.includes(oddity)
    const pass = !repeated && round.keys.test(text) && (realm === 2 ? (words.length > 1 || text.length >= 10) : words.length >= 4)
    const feedback = [
      ['La IA detectó una defensa con su propia lógica. El tribunal acepta la contradicción.', 'La IA no encontró un argumento. Prueba a introducir un «porque» o un «entonces» absurdo.'],
      ['Tu plan usa un recurso de la escena. Sigues en línea, al menos por hoy.', `Tu plan no aprovecha los recursos de la escena.${hard && damage < injuries.length ? ` Avería acumulada: ${injuries[damage].toLowerCase()}.` : ''}`],
      ['El diablo anotó tu ocurrencia en su libreta negra.', 'El diablo pide que encaje en la escena y que no sea lo primero que se le ocurriría a cualquiera.'],
    ]
    if (realm === 1 && hard && !pass) setDamage(Math.min(damage + 1, injuries.length))
    if (realm === 2 && !repeated) setOddities([...oddities, oddity])
    setError('')
    setResult({ pass, copy: repeated ? 'El diablo ya oyó esa respuesta. Aquí hasta los chistes tienen una sola vida.' : feedback[realm][pass ? 0 : 1] })
    setRounds(rounds.map((value, index) => index === realm ? value + 1 : value))
    moveFocus.current = true
    setPhase('result')
  }

  function reset() {
    setHard(false)
    setDamage(0)
    setRounds([0, 0, 0])
    setOddities([])
    if (phase !== 'menu') moveFocus.current = true
    navigate(1)
    setPhase('menu')
    setError('')
    setAnswer('')
    help.current?.close()
  }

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

            {phase === 'menu' ? <>
              <h1 id="realm-title" ref={heading} tabIndex={-1} className="font-serif text-[clamp(2.65rem,11vw,4.45rem)] leading-[.98] font-bold tracking-[-.055em] [text-shadow:0_2px_20px_#171210] md:text-[clamp(3rem,5.9vw,6.25rem)]">{world.title}</h1>
              <p className="mt-4 max-w-[39ch] text-base leading-relaxed text-[#f0e5da] [text-shadow:0_1px_6px_#111]">{world.description}</p>
              <p className="mt-4 text-sm text-[#f0e5da]">{world.rule}</p>
              {realm === 1 && <div className="mt-5 rounded-lg border border-[#4b3529] bg-[#241b17]">
                <button type="button" role="switch" aria-checked={hard} aria-label="Modo lesiones" onClick={() => setHard(!hard)} className="flex min-h-[66px] w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-[#2e211a]">
                  <span className="grid size-9 shrink-0 place-items-center rounded border border-[#71472f] bg-[#38251b] text-[#ffad79]"><Icon name="cross" size={18}/></span>
                  <span className="grow"><strong className="block text-base leading-tight">Modo lesiones</strong><span className="block text-sm leading-tight text-[#d1bcae]">Acumula daños si fallas</span></span>
                  <span className={`relative h-6 w-11 shrink-0 rounded-full border ${hard ? 'border-[#ffa470] bg-[#fb8a50]' : 'border-[#806450] bg-[#332820]'}`}><span className={`absolute top-[3px] size-4 rounded-full transition-all ${hard ? 'left-[23px] bg-[#2b1913]' : 'left-[3px] bg-[#ddc6b6]'}`}/></span>
                </button>
                {damage > 0 && <p className="px-3 pb-3 text-sm text-[#ffd0ae]">{injuries.slice(0, damage).join(' · ')}</p>}
              </div>}
              <button onClick={start} className="mt-5 flex min-h-13 w-full cursor-pointer items-center gap-2 rounded-full bg-[var(--bright)] px-5 text-base font-bold text-[#211411] transition-colors hover:bg-[#fff2de] sm:max-w-[240px]"><Icon name="play" size={18}/> Jugar <span className="ml-auto"><Icon name="right" size={19}/></span></button>
            </> : phase === 'round' ? <>
              <h1 id="realm-title" className="text-3xl leading-tight font-black tracking-tight sm:text-4xl">Turno {rounds[realm] + 1}<span className="text-[var(--accent)]">.</span></h1>
              <p className="mt-2 text-base leading-relaxed text-[#dac9bd]">{round.prompt}</p>
              {realm === 1 && hard && damage > 0 && <p className="mt-2 text-sm text-[var(--bright)]">Daños activos: {injuries.slice(0, damage).join(' · ')}.</p>}
              <form className="mt-3" onSubmit={submit}>
                <label htmlFor="answer" className="block font-mono text-sm text-[var(--bright)]">{world.label}</label>
                <textarea ref={field} id="answer" value={answer} maxLength={320} rows={2} aria-invalid={!!error} aria-describedby={error ? 'answer-error' : 'round-rule'} onChange={event => { setAnswer(event.target.value); setError('') }} placeholder="Escribe tu respuesta…" className="mt-2 w-full resize-y rounded-lg border border-[#755a4b] bg-[#161211] p-3 text-base text-[#f5e9dc] placeholder:text-[#bba89a]"/>
                <p id="round-rule" className="mt-1 text-sm text-[#d0b9a8]">{realm === 1 ? `Hasta ${planLimit} palabras` : world.rule}</p>
                {error && <p id="answer-error" role="alert" className="mt-2 text-sm text-[#ffb5a0]">{error}</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" onClick={() => { moveFocus.current = true; setPhase('menu') }} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-[#755a4b] px-3 text-sm hover:border-[var(--bright)]"><Icon name="back" size={16}/> Volver</button>
                  <button type="submit" className="min-h-11 flex-1 cursor-pointer rounded-lg bg-[var(--accent)] px-4 text-sm font-black text-[#211411] hover:bg-[var(--bright)]">{world.action}</button>
                </div>
              </form>
            </> : <>
              <h1 id="realm-title" ref={heading} tabIndex={-1} className="text-3xl leading-tight font-black tracking-tight sm:text-4xl">{result?.pass ? 'Aceptado' : 'Rechazado'}<span className="text-[var(--accent)]">.</span></h1>
              <p className="mt-3 text-base leading-relaxed text-[#dac9bd]">{result?.copy}</p>
              <blockquote className="mt-4 max-h-24 overflow-auto rounded border-l-2 border-[var(--accent)] bg-[#261e1a] px-3 py-2 text-sm break-words">«{answer.trim()}»</blockquote>
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={() => { moveFocus.current = true; setPhase('menu') }} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-[#755a4b] px-3 text-sm hover:border-[var(--bright)]"><Icon name="back" size={16}/> Al menú</button>
                <button onClick={start} className="flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-sm font-black text-[#211411] hover:bg-[var(--bright)]">Siguiente turno <Icon name="right" size={16}/></button>
              </div>
            </>}
          </div>
        </section>

      </main>

      <dialog ref={help} aria-labelledby="help-title" className="fixed inset-0 m-auto max-h-[90dvh] w-[min(92vw,490px)] overflow-auto rounded-xl border border-[#9c6649] bg-[#211815] p-5 text-[#f5e9dc] backdrop:bg-black/75 sm:p-7">
        <div className="flex items-center justify-between gap-3"><h2 id="help-title" className="text-3xl font-black tracking-tight">Cómo jugar</h2><button autoFocus onClick={() => help.current?.close()} aria-label="Cerrar ayuda" className="grid size-11 cursor-pointer place-items-center rounded-md border border-[#755a4b] hover:border-[#ff9a64]"><Icon name="close"/></button></div>
        <p className="mt-3 text-base leading-relaxed text-[#dac9bd]">Desde Tierra, toca la aureola para subir al Cielo o los cuernos para bajar al Infierno. La espada te devuelve a Tierra. También puedes deslizar sobre la ilustración, girar la rueda del ratón o usar las flechas del teclado.</p>
        <p className="mt-3 text-base leading-relaxed text-[#dac9bd]">Los veredictos se calculan con reglas locales, sin una IA real. Si recargas la página, la partida vuelve a empezar.</p>
        <button onClick={reset} className="mt-5 min-h-11 cursor-pointer rounded-lg bg-[#ff884b] px-4 text-sm font-black text-[#211411] hover:bg-[#ffc08c]">Reiniciar sesión</button>
      </dialog>
    </div>
  ) 
}

  export { worlds, Icon, travelDuration, isMadridNight, RobotArt, Portal }

