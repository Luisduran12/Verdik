// VERDIK · Servicio API
import { RUTAS_API } from '../utilidades/constantes'

export async function analizarTexto(texto) {
  const r = await fetch(RUTAS_API.ANALIZAR, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ texto })
  })
  if (!r.ok) {
    const e = await r.json().catch(() => ({}))
    throw new Error(e.error || 'Error al analizar')
  }
  return await r.json()
}

export async function analizarArchivo(archivoBase64, mimeType, contextoTexto = '') {
  const r = await fetch(RUTAS_API.ANALIZAR, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      archivo: archivoBase64,
      tipoArchivo: mimeType,
      texto: contextoTexto
    })
  })
  if (!r.ok) {
    const e = await r.json().catch(() => ({}))
    // Errores temporales (503): mensaje específico
    if (r.status === 503) {
      const err = new Error(e.detalle || e.error || 'Servicio temporalmente no disponible')
      err.codigo = 503
      err.recuperable = true
      throw err
    }
    throw new Error(e.error || `Error al analizar archivo (${r.status})`)
  }
  return await r.json()
}

export async function transcribirAudio(audioBase64, mimeType) {
  const r = await fetch(RUTAS_API.TRANSCRIBIR, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ audio: audioBase64, mimeType })
  })
  if (!r.ok) {
    const e = await r.json().catch(() => ({}))
    throw new Error(e.error || `Error al transcribir (${r.status})`)
  }
  return await r.json()
}

export async function verificarSalud() {
  try {
    const r = await fetch(RUTAS_API.SALUD)
    if (!r.ok) throw new Error('Salud fallo')
    return await r.json()
  } catch (e) {
    return {
      timestamp: new Date().toISOString(),
      motores: { groq: false, gemini: false, local: true },
      capacidades: { texto: true, imagen: false, pdf: false, audio: false },
      error: e.message
    }
  }
}
