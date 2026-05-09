// =============================================================================
// VERDIK · Endpoint de transcripcion de audio
// Usa Whisper Large v3 de Groq (gratis y rapido)
// =============================================================================

import { MODELOS, URLS } from './_lib/config.js'
import { rateLimit } from './_lib/rateLimit.js'

export const config = {
  api: {
    bodyParser: { sizeLimit: '25mb' }
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Metodo no permitido' })
  }

  // Rate limiting: 10 peticiones por minuto por IP (audio gasta mas cuota)
  const rl = rateLimit(req, { max: 10, ventanaMs: 60_000 })
  res.setHeader('X-RateLimit-Remaining', rl.restantes)
  res.setHeader('X-RateLimit-Reset', Math.ceil(rl.resetEn / 1000))
  if (!rl.permitido) {
    return res.status(429).json({
      error: 'Demasiadas peticiones de audio. Intenta en un minuto.',
      reintentar_en_segundos: Math.ceil((rl.resetEn - Date.now()) / 1000)
    })
  }

  try {
    const { audio, mimeType } = req.body
    console.log('TRANSCRIPCION:', { mimeType, size: audio?.length })

    if (!audio) {
      return res.status(400).json({ error: 'Audio requerido' })
    }

    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      return res.status(500).json({
        error: 'GROQ_API_KEY no configurada en el servidor'
      })
    }

    const inicio = Date.now()

    // Limpiar el prefijo data:audio/...;base64,
    const datosLimpios = audio.includes(',') ? audio.split(',')[1] : audio
    const buffer = Buffer.from(datosLimpios, 'base64')

    // Extraer mimeBase y extension
    const mimeBase = (mimeType || 'audio/webm').split(';')[0]
    const ext = mimeBase.split('/')[1] || 'webm'

    // Usar FormData nativo (disponible en Node 18+)
    const formData = new FormData()
    formData.append('model', MODELOS.GROQ_AUDIO)
    formData.append('language', 'es')
    formData.append('response_format', 'json')
    
    // Crear un Blob a partir del buffer para adjuntarlo al FormData
    const audioBlob = new Blob([buffer], { type: mimeBase })
    formData.append('file', audioBlob, `audio.${ext}`)

    const r = await fetch(URLS.GROQ_AUDIO, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`
        // El Content-Type se establece automaticamente con el boundary correcto al usar FormData
      },
      body: formData
    })

    if (!r.ok) {
      const errBody = await r.text()
      throw new Error(`Whisper ${r.status}: ${errBody.slice(0, 200)}`)
    }

    const data = await r.json()

    return res.status(200).json({
      texto: data.text,
      tiempo_ms: Date.now() - inicio,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Error /api/transcribir:', error)
    return res.status(500).json({
      error: 'Error al transcribir audio',
      detalle: error.message
    })
  }
}
