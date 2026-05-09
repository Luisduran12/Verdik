// =============================================================================
// VERDIK · Endpoint de Healthcheck
// Verifica el estado del servidor y la disponibilidad de las API keys.
// =============================================================================

export default async function handler(req, res) {
  const status = {
    sistema: 'VERDIK Forensic Intelligence',
    estado: 'operacional',
    timestamp: new Date().toISOString(),
    servicios: {
      groq: !!process.env.GROQ_API_KEY,
      gemini: !!process.env.GEMINI_API_KEY
    },
    version: '2.5.0-refactor'
  }

  const code = (status.servicios.groq && status.servicios.gemini) ? 200 : 503
  if (code === 503) status.estado = 'degradado'

  return res.status(code).json(status)
}
