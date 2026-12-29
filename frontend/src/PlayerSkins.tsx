export const playerSkins = [
  { id: 'suit', name: 'Trajeado', metal: '#b4d9d4', shadow: '#637f82', outfit: '#293448', trim: '#e9bc74' },
  { id: 'swim', name: 'Bañador verde', metal: '#e6a77d', shadow: '#ad7059', outfit: '#e6a77d', trim: '#b5f252' },
  { id: 'bird', name: 'Paloma', metal: '#c5cee1', shadow: '#77869e', outfit: '#969fb4', trim: '#a6dfc6' },
  { id: 'alm', name: 'equipacion 1', metal: '#e9c4b9', shadow: '#937279', outfit: '#fff5e6', trim: '#df343e' },
  { id: 'betis', name: 'equipacion 2', metal: '#bbdfc6', shadow: '#557e6d', outfit: '#fff9eb', trim: '#16894d' },
  { id: 'mal', name: 'equipacion 3', metal: '#b6dbf4', shadow: '#567f9c', outfit: '#e9f7ff', trim: '#348bd0' },
  { id: 'trump', name: 'Don Al-Trum', metal: '#f3bd8b', shadow: '#9b6757', outfit: '#223450', trim: '#e33f49' },
  { id: 'abalos', name: 'Amar no es delito', metal: '#dbb8ad', shadow: '#8e7778', outfit: '#43434d', trim: '#8f374e' },
  { id: 'warrior', name: 'Guerrero', metal: '#edbda2', shadow: '#8a6b7c', outfit: '#264d92', trim: '#f1c676' },
  { id: 'lentil', name: 'Lenteja', metal: '#a3d883', shadow: '#537948', outfit: '#694590', trim: '#f4f3dd' },
  { id: 'expert', name: 'experto', metal: '#dbb29f', shadow: '#866a68', outfit: '#282731', trim: '#a9a5e8' },
  { id: 'courier', name: 'repartidor', metal: '#c5d9bc', shadow: '#536e5c', outfit: '#293a34', trim: '#ffda43' },
] as const

const guestSkin: PlayerSkin = { id: 'suit', name: 'Invitado de prueba', metal: '#d1b2ed', shadow: '#725c94', outfit: '#44345b', trim: '#ffafac' }
export type PlayerSkin = { id: typeof playerSkins[number]['id']; name: string; metal: string; shadow: string; outfit: string; trim: string }

export function PlayerPortrait({ skin, className }: { skin: PlayerSkin; className: string }) {
  const { id, metal, shadow, outfit, trim } = skin
  const football = id === 'alm' || id === 'betis' || id === 'mal'
  const suit = id === 'suit' || id === 'trump' || id === 'abalos'
  return <svg aria-hidden="true" viewBox="0 0 100 112" className={className}>
    <ellipse cx="50" cy="105" rx="40" ry="5" fill={shadow} opacity=".55"/>
    {id === 'courier' && <>
      <rect x="64" y="48" width="31" height="40" rx="5" fill={trim} stroke="#78541b" strokeWidth="2"/>
      <path d="M68 57h23m-20 7h18" stroke="#9e6919" strokeWidth="1.6"/>
      <path d="M79 69h11v8H79z" fill="#fff5e5"/><path d="M79 69h3.5v8H79zm7.5 0H90v8h-3.5z" fill="#dd3b49"/>
    </>}
    {id === 'lentil' && <path d="M45 56q-19-6-26 5L8 96q14 8 34 2l8-22 8 22q20 6 34-2L81 61q-7-11-26-5Z" fill={trim} stroke="#a5af9f" strokeWidth="2"/>}
    <path d="M34 88h12v15H31v-5zm20 0h12l3 10v5H54z" fill={id === 'bird' ? '#df846f' : outfit} stroke="#171519" strokeWidth="2"/>
    <path d="M25 63q-11 1-15 9L6 83l9 5 12-13m48-12q11 1 15 9l4 11-9 5-12-13" fill={outfit} stroke={shadow} strokeWidth="2"/>
    <path d="M24 66q8-9 19-11h14q11 2 19 11l-8 27H32z" fill={outfit} stroke={shadow} strokeWidth="2"/>
    {id === 'warrior' && <>
      <path d="m25 64 13-5 3 10h18l3-10 13 5-6 20H31Z" fill="#fff4de" stroke="#273b65" strokeWidth="1.6"/>
      <path d="m36 74 28 0-2 11H38zM31 61l7-2 5 11h-6zm38 0-7-2-5 11h6z" fill={trim}/>
      <path d="M39 78h22m-22 3h21" stroke="#986c50" strokeWidth="1.1"/>
    </>}
    {id === 'lentil' && <path d="M22 62q9-8 19-5l9 9 9-9q10-3 19 5l-4 8-13-4-11 7-11-7-13 4Z" fill={trim} stroke="#a5af9f" strokeWidth="1.4"/>}
    {id === 'expert' && <path d="M33 61q17 15 34 0l-5 15-12 5-12-5ZM45 78l-2 8m12-8 2 8" fill="#3b394b" stroke={trim} strokeWidth="1.2"/>}
    {id === 'courier' && <><path d="M34 62l2 28m30-28-2 28" stroke={trim} strokeWidth="5"/><path d="M45 76h10m-10 4h7" stroke="#fff4bb" strokeWidth="1.8" strokeLinecap="round"/></>}
    {suit && <>
      <path d="m41 60 9 27 9-27Z" fill="#fff3e3"/><path d="m50 63 4 4-2 3 2 11-4 6-4-6 2-11-2-3z" fill={trim}/>
      <path d="m40 60-6 9 5 2-3 5 12 10m12-26 6 9-5 2 3 5-12 10" fill="none" stroke="#a9aeba" strokeOpacity=".65" strokeWidth="1.4"/>
      <path d="M62 74h7" stroke={trim} strokeWidth="2"/>
    </>}
    {id === 'swim' && <path d="m32 60 5-2 10 19q3 6 6 0l10-19 5 2-9 27q-2 6-9 7-7-1-9-7Z" fill={trim} stroke="#486c30" strokeWidth="1.3"/>}
    {id === 'bird' && <>
      <path d="M37 62q-18-1-24 14 0 11 12 15 16-5 20-20m18-9q18-1 24 14 0 11-12 15-16-5-20-20" fill="#adb8cc" stroke="#667487" strokeWidth="2"/>
      <path d="M17 79q8-2 15-9m-12 14q10-3 16-11m47 6q-8-2-15-9m12 14q-10-3-16-11" fill="none" stroke="#55637a" strokeWidth="2"/>
    </>}
    {football && <>
      <path d="M32 63h7l1 29h-6zm14-6h8v36h-8zm15 5h7l-2 30h-6z" fill={trim}/>
      <path d="M43 58q7 9 14 0" fill="none" stroke="#263246" strokeWidth="2.5"/>
      {id === 'betis' ? <><path d="m58 68 11 0-5.5 7z" fill="#fff9eb" stroke="#265b42"/><path d="m59 65-1-3 3 1 2-3 2 3 3-1-1 3z" fill="#e6b65f"/></> : <path d="M61 66h6v6l-3 3-3-3z" fill="#ffe0a0" stroke="#41495c" strokeWidth="1"/>}
    </>}
    {!['warrior', 'lentil', 'expert', 'courier'].includes(id) && <><path d="M50 20V9" stroke={metal} strokeWidth="3"/><circle cx="50" cy="8" r="4" fill={trim}/></>}
    {id === 'lentil' && <path d="m25 35-12-7 8 20 9 3m45-16 12-7-8 20-9 3" fill={metal} stroke={shadow} strokeWidth="2"/>}
    <rect x="23" y="17" width="54" height="47" rx="19" fill={metal} stroke={shadow} strokeWidth="2.6"/>
    <path d="M29 32q6-11 18-12" fill="none" stroke="#fff5e9" strokeWidth="2" strokeLinecap="round"/>
    {id !== 'expert' && <>
      <rect x="29" y="34" width="42" height="18" rx="9" fill="#201d24"/>
      <circle cx="41" cy="42" r="3" fill="#ecfff2"/><circle cx="59" cy="42" r="3" fill="#ecfff2"/>
    </>}
    {id === 'swim' && <>
      <path d="M24 28q-4-11 7-13 2-8 12-7 7-8 16 0 12-3 16 7 7 3 2 13-11-7-17-7t-15 3q-11-2-21 4" fill="#24212a"/>
      <path d="M31 37q9-5 16 0v5q-8 6-16 0Zm22 0q9-5 16 0v5q-8 6-16 0Zm-6 1h6" fill="#9caeaf" stroke="#f9f5ed" strokeWidth="1.2"/>
      <path d="M50 53q-5-5-13 1 7 5 13 1 6 4 13-1-8-6-13-1" fill="#302026"/>
    </>}
    {id === 'bird' && <>
      <path d="M31 51q19 5 38 0l-9 11H40Z" fill={trim}/>
      <path d="m50 45 9 7-9 6-9-6Z" fill="#ffc888" stroke="#85575f" strokeWidth="1.4"/>
    </>}

    {id === 'trump' && <path d="M22 29q-2-14 11-18 17-5 32 1l14-4q-1 10-9 14l7 7q-10-5-20-5-12-1-27 8l5-10z" fill="#f6d06d" stroke="#b37f3d" strokeWidth="1.5"/>}
    {id === 'abalos' && <>
      <path d="M23 28q4-16 19-17 22-5 33 13l-9 2q-11-9-26-3l-11 8z" fill="#64606b" stroke="#443944" strokeWidth="1.5"/>
      <path d="M31 37h16v9H34l-3-3Zm22 0h16l-3 9H53Zm-6 3h6" fill="none" stroke="#fff2df" strokeWidth="1.5"/>
      <path d="M32 51q18 8 36 0-3 12-18 13-13-1-18-13" fill="#655660"/><path d="M44 55q6 2 12 0" stroke="#f5e1d8" strokeWidth="1.3" strokeLinecap="round"/>
    </>}
    {id === 'warrior' && <>
      <path d="m24 35-5-17 10 5-1-14 12 9 2-15 9 10 11-9-2 12L75 7l-5 17 11-4-7 15-12-11-12 9-10-9Z" fill="#211c30" stroke="#6f5681" strokeWidth="1.5"/>
      <path d="m34 38 11 3m21-3-11 3" stroke="#f4c3a6" strokeWidth="2.2" strokeLinecap="round"/>
    </>}
    {id === 'lentil' && <>
      <path d="M22 30q-4-20 15-23h26q18 3 15 23-28-9-56 0Z" fill={trim} stroke="#a5af9f" strokeWidth="1.6"/>
      <path d="M24 20q26-10 51 0m-51 5q25-10 52 0" fill="none" stroke="#b3c8ad" strokeWidth="1.4"/>
      <path d="M45 56h10" stroke="#466740" strokeWidth="2" strokeLinecap="round"/>
    </>}
    {id === 'expert' && <>
      <path d="M24 31q0-13 12-16 5-8 11-7-2-6 6-6 8-1 9 6 0 4-4 6 14 0 18 17l-9-5-3-6q-16 5-27 0l-6 9Z" fill="#30252c"/>
      <path d="M30 25q4-7 10-8m23 0q6 2 8 7" fill="none" stroke="#70524f" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M23 43V34c0-28 54-28 54 0v9m0 0v6q0 7-13 7" fill="none" stroke={trim} strokeWidth="3.2" strokeLinecap="round"/>
      <rect x="19" y="35" width="9" height="15" rx="4" fill="#4f4865"/><rect x="72" y="35" width="9" height="15" rx="4" fill="#4f4865"/>
      <path d="M31 49q7 6 19 3 10 3 19-3-2 16-19 18-17-2-19-18Z" fill="#50353a"/>
      <path d="M42 58q8-8 16-1l-1 5-15-1Z" fill="#231a24"/><path d="M44 58q6-4 12-1" fill="none" stroke="#fff0dd" strokeWidth="1.4" strokeLinecap="round"/>
      <path d="m33 34 12 5m22-5-12 5" fill="none" stroke="#4c2d33" strokeWidth="2.6" strokeLinecap="round"/>
      <path d="M29 40h4m34 0h4m-26 2q5-4 10 0" fill="none" stroke="#221c25" strokeWidth="2"/>
      <rect x="31" y="37" width="16" height="12" rx="4" fill="#f0cfb9" fillOpacity=".42" stroke="#221c25" strokeWidth="2.4"/>
      <rect x="53" y="37" width="16" height="12" rx="4" fill="#f0cfb9" fillOpacity=".42" stroke="#221c25" strokeWidth="2.4"/>
      <path d="m35 41 8 3m14 0 8-3" fill="none" stroke="#2a1d28" strokeWidth="1.7" strokeLinecap="round"/>
      <circle cx="42" cy="45" r="1.6" fill="#2a1d28"/><circle cx="58" cy="45" r="1.6" fill="#2a1d28"/>
    </>}
    {id === 'courier' && <>
      <path d="M23 31q-2-19 14-23h24q14 4 16 23l-13 2-14-7-14 7Z" fill={trim} stroke="#78541b" strokeWidth="1.6"/>
      <path d="M31 31q22-9 47-4l6 5q-24 5-53-1Z" fill="#d39b20" stroke="#78541b" strokeWidth="1.3"/>
      <path d="M45 16h10" stroke="#fff5bf" strokeWidth="2.7" strokeLinecap="round"/>
    </>}
  </svg>
}
