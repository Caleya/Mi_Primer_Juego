import { useRef, useState } from 'react'
import { api, type Plano } from './api'

type Escenario = { id: string; enunciado: string }
type Reto = { plano: Plano; fecha: string; escenarios: Escenario[] }
type Jugada = { escenarioId: string; respuesta: string }
type Nota = { estado: string; puntos: number; veredicto: string; historia?: string[] }

export function usePartida(plano: Plano) {
  const [fase, setFase] = useState<'menu' | 'ronda' | 'resultado'>('menu')
  const [reto, setReto] = useState<Reto | null>(null)
  const [jugadas, setJugadas] = useState<Jugada[]>([])
  const [respuesta, setRespuesta] = useState('')
  const [notas, setNotas] = useState<Nota[]>([])
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const version = useRef(0)

  const actual = reto?.plano === plano ? reto : null
  const turno = actual ? jugadas.length : 0

  function volver() {
    version.current++
    setFase('menu')
    setRespuesta('')
    setError('')
    setEnviando(false)
  }

  function escribir(texto: string) {
    setRespuesta(texto)
    setError('')
  }

  async function empezar() {
    const v = ++version.current
    setFase('ronda')
    setRespuesta('')
    setError('')
    if (actual && jugadas.length) return
    setReto(null)
    setJugadas([])
    try {
      const datos = await api(`/api/reto?plano=${plano}`)
      if (v === version.current) setReto({ ...datos, plano })
    } catch (e) {
      if (v === version.current) setError((e as Error).message)
    }
  }

  async function enviar() {
    const texto = respuesta.trim()
    if (!actual || enviando) return
    if (!texto) { setError('Escribe una respuesta antes de enviarla.'); return }
    const nuevas = [...jugadas, { escenarioId: actual.escenarios[turno].id, respuesta: texto }]
    if (nuevas.length < actual.escenarios.length) {
      setJugadas(nuevas)
      escribir('')
      return
    }
    const v = version.current
    setEnviando(true)
    setError('')
    try {
      const datos = await api('/api/juzgar', { plano, fecha: actual.fecha, jugadas: nuevas })
      if (v !== version.current) return
      setNotas(datos.resultados)
      setJugadas([])
      setFase('resultado')
    } catch (e) {
      if (v === version.current) setError((e as Error).message)
    } finally {
      if (v === version.current) setEnviando(false)
    }
  }

  return {
    fase, respuesta, notas, error, enviando,
    turno: turno + 1,
    total: actual?.escenarios.length ?? 1,
    enunciado: actual?.escenarios[turno]?.enunciado,
    empezar, enviar, escribir, volver,
  }
}