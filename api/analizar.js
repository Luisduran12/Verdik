// =============================================================================
// VERDIK · Endpoint principal de analisis forense
//
// FLUJO:
// 1. Si hay archivo (imagen/PDF) → Gemini multimodal extrae y analiza
// 2. Si solo hay texto → Groq hace analisis primario rapido (~150ms)
// 3. Gemini valida y mejora la reescritura legal
// 4. Si todo falla → motor local responde
// =============================================================================

import { promptAnalisisTexto, promptValidacion, promptMultimodal } from './_lib/prompts.js'
import { clasificarLocal } from './_lib/clasificadorLocal.js'
import { MODELOS, URLS, LIMITES_API } from './_lib/config.js'
import { parsearAnalisis } from './_lib/esquemas.js'
import { rateLimit } from './_lib/rateLimit.js'
import { hashTexto, cacheGet, cacheSet } from './_lib/cache.js'

export const config = {
  api: {
    bodyParser: { sizeLimit: '25mb' }
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Metodo no permitido' })
  }

  // Rate limiting: 20 peticiones por minuto por IP
  const rl = rateLimit(req, { max: 20, ventanaMs: 60_000 })
  res.setHeader('X-RateLimit-Remaining', rl.restantes)
  res.setHeader('X-RateLimit-Reset', Math.ceil(rl.resetEn / 1000))
  if (!rl.permitido) {
    return res.status(429).json({
      error: 'Demasiadas peticiones. Intenta en un minuto.',
      reintentar_en_segundos: Math.ceil((rl.resetEn - Date.now()) / 1000)
    })
  }

  try {
    const { texto, archivo, tipoArchivo } = req.body

    // Validaciones basicas
    if (!texto && !archivo) {
      return res.status(400).json({ error: 'Se requiere texto o archivo para analizar' })
    }
    if (texto && texto.length > LIMITES_API.TEXTO_MAX) {
      return res.status(400).json({ error: `Texto demasiado largo (max ${LIMITES_API.TEXTO_MAX} caracteres)` })
    }
    if (texto && texto.trim().length < LIMITES_API.TEXTO_MIN && !archivo) {
      return res.status(400).json({ error: 'Texto demasiado corto' })
    }

    const inicio = Date.now()
    let resultado = null
    let motorPrimario = null
    let motorValidacion = null

    // Cache: si el mismo texto ya fue analizado, devolver resultado anterior
    let claveCache = null
    if (texto && !archivo) {
      claveCache = await hashTexto(texto)
      const cacheado = cacheGet(claveCache)
      if (cacheado) {
        return res.status(200).json({
          ...cacheado,
          motor: cacheado.motor + '-cache',
          tiempo_ms: Date.now() - inicio,
          timestamp: new Date().toISOString()
        })
      }
    }

    // --- RAMA 1: con archivo (imagen o PDF) → Gemini multimodal ---
    if (archivo) {
      try {
        resultado = await analizarConGeminiMultimodal(archivo, tipoArchivo, texto || '')
        motorPrimario = 'gemini-multimodal'
      } catch (err) {
        console.warn('Gemini multimodal falló:', err.message)
        // Fallback: si hay texto adicional, intentar con texto solo
        if (texto && texto.trim().length >= 3) {
          try {
            resultado = await analizarConGroq(texto)
            motorPrimario = 'groq-fallback-tras-multimodal'
          } catch (e2) {
            console.warn('Groq fallback también falló:', e2.message)
          }
        }

        // Si ningún motor pudo, devolver error claro al usuario en vez de
        // caer al clasificador local con basura
        if (!resultado) {
          return res.status(503).json({
            error: 'No se pudo analizar el archivo en este momento.',
            detalle: 'El servicio de análisis multimodal está temporalmente no disponible. Puedes intentar describir el contenido del archivo en texto.',
            motor: 'fallido',
            archivo_recibido: true,
            timestamp: new Date().toISOString()
          })
        }
      }
    }
    // --- RAMA 2: solo texto → Groq primario + Gemini validacion ---
    else if (texto) {
      try {
        resultado = await analizarConGroq(texto)
        motorPrimario = 'groq'
      } catch (err) {
        console.warn('Groq fallo:', err.message)
      }

      // Si Groq fallo, probar Gemini directo
      if (!resultado) {
        try {
          resultado = await analizarConGeminiTexto(texto)
          motorPrimario = 'gemini-directo'
        } catch (err) {
          console.warn('Gemini directo fallo:', err.message)
        }
      }

      // Si Groq exitoso, validar con Gemini SOLO en casos ambiguos o criticos.
      // Casos con confianza >= 75 y categoria no critica no necesitan doble chequeo,
      // lo que ahorra ~60% de llamadas a Gemini sin perder calidad.
      if (resultado && motorPrimario === 'groq') {
        const necesitaValidacion =
          resultado.confianza < 75 ||
          resultado.categoria === 'limitrofe' ||
          ['amenaza', 'odio'].includes(resultado.categoria)

        if (necesitaValidacion) {
          try {
            const validado = await validarConGemini(texto, resultado)
            resultado = { ...resultado, ...validado }
            motorValidacion = 'gemini'
          } catch (err) {
            console.warn('Validacion Gemini fallo (no critico):', err.message)
          }
        } else {
          motorValidacion = 'omitida-alta-confianza'
        }
      }
    }

    // --- RAMA 3: ultimo recurso → motor local ---
    if (!resultado) {
      resultado = clasificarLocal(texto || 'sin texto')
      motorPrimario = 'local'
    }

    // Log diagnóstico: mostrar estructura antes de validar (solo en multimodal)
    if (motorPrimario === 'gemini-multimodal') {
      console.log('VERDIK · Gemini multimodal raw (primeros 800 chars):',
        JSON.stringify(resultado).slice(0, 800))
    }

    // Validacion Zod: si la estructura del modelo IA es invalida, caemos a local
    // en vez de devolver datos corruptos que crasheen el frontend
    try {
      resultado = parsearAnalisis(resultado)
    } catch (errValidacion) {
      console.error('VERDIK · Validacion Zod falló:', errValidacion.message)
      resultado = clasificarLocal(texto || 'sin texto')
      motorPrimario = 'local-fallback-validacion'
      motorValidacion = null
    }

    // Guardar en cache para futuras peticiones identicas
    if (claveCache && resultado) cacheSet(claveCache, resultado)

    return res.status(200).json({
      ...resultado,
      motor: motorPrimario,
      motor_validacion: motorValidacion,
      tiempo_ms: Date.now() - inicio,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Error /api/analizar:', error)
    return res.status(500).json({
      error: 'Error interno del servidor',
      detalle: error.message
    })
  }
}

// ===== GROQ · Analisis textual rapido =====
async function analizarConGroq(texto) {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) throw new Error('GROQ_API_KEY no configurada')

  const prompt = promptAnalisisTexto(texto)
  const r = await fetch(URLS.GROQ_CHAT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: MODELOS.GROQ_TEXTO,
      messages: [
        { role: 'system', content: prompt.sistema },
        { role: 'user', content: prompt.usuario }
      ],
      temperature: 0.1,
      response_format: { type: 'json_object' },
      max_tokens: 3000
    })
  })

  if (!r.ok) {
    const errBody = await r.text()
    throw new Error(`Groq ${r.status}: ${errBody.slice(0, 200)}`)
  }
  const data = await r.json()
  return JSON.parse(data.choices[0].message.content)
}

// ===== GEMINI · Validacion y mejora =====
async function validarConGemini(textoOriginal, analisisPrev) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new Error('GEMINI_API_KEY no configurada')

  const prompt = promptValidacion(textoOriginal, analisisPrev)
  const url = `${URLS.GEMINI_BASE}/${MODELOS.GEMINI}:generateContent?key=${apiKey}`

  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: prompt.sistema }] },
      contents: [{ role: 'user', parts: [{ text: prompt.usuario }] }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json',
        maxOutputTokens: 3000
      }
    })
  })

  if (!r.ok) throw new Error(`Gemini validacion ${r.status}`)
  const data = await r.json()
  return JSON.parse(data.candidates[0].content.parts[0].text)
}

// ===== GEMINI · Analisis textual directo (fallback de Groq) =====
async function analizarConGeminiTexto(texto) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new Error('GEMINI_API_KEY no configurada')

  const prompt = promptAnalisisTexto(texto)
  const url = `${URLS.GEMINI_BASE}/${MODELOS.GEMINI}:generateContent?key=${apiKey}`

  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: prompt.sistema }] },
      contents: [{ role: 'user', parts: [{ text: prompt.usuario }] }],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: 'application/json',
        maxOutputTokens: 3000
      }
    })
  })

  if (!r.ok) throw new Error(`Gemini texto ${r.status}`)
  const data = await r.json()
  return JSON.parse(data.candidates[0].content.parts[0].text)
}

// ===== GEMINI · Multimodal (imagenes y PDFs) =====
async function analizarConGeminiMultimodal(archivoBase64, mimeType, contextoExtra) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new Error('GEMINI_API_KEY no configurada')

  // Pasa contextoExtra al constructor para que lo incluya en el prompt de usuario
  const prompt = promptMultimodal(contextoExtra)
  const url = `${URLS.GEMINI_BASE}/${MODELOS.GEMINI}:generateContent?key=${apiKey}`

  // Limpiar el prefijo data:tipo;base64,
  const datosLimpios = archivoBase64.includes(',')
    ? archivoBase64.split(',')[1]
    : archivoBase64

  // ORDEN IMPORTANTE: texto del prompt primero, luego el archivo.
  // Gemini entiende mejor las instrucciones cuando el texto precede al contenido visual.
  const partes = [
    { text: prompt.usuario },
    { inlineData: { mimeType: mimeType || 'image/jpeg', data: datosLimpios } }
  ]

  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: prompt.sistema }] },
      contents: [{ role: 'user', parts: partes }],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: 'application/json',
        // 8192 es el máximo de Gemini 2.5 Flash. El JSON multimodal puede ser largo
        // si el texto de la imagen es extenso: necesitamos todos los tokens posibles.
        maxOutputTokens: 8192
      }
    })
  })

  if (!r.ok) {
    const errBody = await r.text()
    throw new Error(`Gemini multimodal ${r.status}: ${errBody.slice(0, 300)}`)
  }
  const data = await r.json()

  // Extraer texto de la respuesta con manejo de casos edge
  const textoCrudo = data?.candidates?.[0]?.content?.parts?.[0]?.text
  const finishReason = data?.candidates?.[0]?.finishReason

  if (!textoCrudo) {
    throw new Error(`Gemini multimodal no devolvió contenido. Razón: ${finishReason || 'sin respuesta'}`)
  }

  // Log de diagnóstico: razón de parada y longitud de respuesta
  console.log(`VERDIK · Gemini multimodal: finishReason=${finishReason}, chars=${textoCrudo.length}`)

  // Parser robusto: si el JSON se truncó (MAX_TOKENS), intentar recuperar
  try {
    return JSON.parse(textoCrudo)
  } catch (jsonErr) {
    console.warn('VERDIK · JSON truncado de Gemini, intentando recuperación:', jsonErr.message)
    // Si el JSON fue cortado, quitamos la última propiedad incompleta y cerramos
    // el objeto para obtener al menos los campos principales (categoria, confianza, etc.)
    const textoReparado = textoCrudo
      .replace(/,\s*"[^"]*":\s*[^,}\]]*$/, '') // quita última propiedad incompleta
      .replace(/,\s*$/, '')                      // quita coma colgante
      + '}'                                      // cierra el objeto
    try {
      const parcial = JSON.parse(textoReparado)
      console.log('VERDIK · JSON reparado exitosamente, categoria:', parcial.categoria)
      return parcial
    } catch {
      throw new Error(`JSON de Gemini irrecuperable (${textoCrudo.length} chars). Razón de corte: ${finishReason}`)
    }
  }
}
