// =============================================================================
// VERDIK · Configuracion centralizada de modelos y endpoints
//
// RAZON: Tener los modelos y URLs en un solo lugar evita que un cambio de
// modelo (p.ej. cuando Google deprecia una version) requiera editar
// multiples archivos. Solo se toca este archivo.
//
// HISTORIAL DE MODELOS GEMINI:
//   - gemini-1.5-flash → deprecado abril 2025
//   - gemini-2.0-flash → se retira 1 junio 2026
//   - gemini-2.5-flash → estable, free tier vigente mayo 2026 ✓
// =============================================================================

export const MODELOS = {
  GROQ_TEXTO: 'llama-3.3-70b-versatile',
  GROQ_AUDIO: 'whisper-large-v3',
  GEMINI: 'gemini-2.5-flash' // estable, free tier vigente mayo 2026
}

export const URLS = {
  GROQ_CHAT: 'https://api.groq.com/openai/v1/chat/completions',
  GROQ_AUDIO: 'https://api.groq.com/openai/v1/audio/transcriptions',
  GEMINI_BASE: 'https://generativelanguage.googleapis.com/v1beta/models'
}

export const LIMITES_API = {
  TEXTO_MAX: 5000,
  TEXTO_MIN: 3,
  TIMEOUT_MS: 25000 // bajo el limite de Vercel (30s) con margen de seguridad
}
