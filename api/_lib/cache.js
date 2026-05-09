// =============================================================================
// VERDIK · Cache in-memory de analisis
//
// Si el mismo texto se analiza multiples veces, reutiliza el resultado
// anterior en vez de gastar cuota de Groq/Gemini. TTL de 24h.
//
// LIMITACION: en serverless cada cold start resetea el cache. Aun asi,
// dentro de una instancia caliente (Vercel mantiene ~15min), evita
// duplicados. Para produccion real, migrar a Upstash Redis.
// =============================================================================

const cache = new Map()
const TTL_MS = 24 * 60 * 60 * 1000 // 24h

/**
 * Genera hash SHA-256 truncado a 16 caracteres para usar como clave de cache.
 * Normaliza a lowercase y trim para que variaciones menores no generen cache miss.
 */
export async function hashTexto(texto) {
  const buf = new TextEncoder().encode(texto.trim().toLowerCase())
  const hash = await crypto.subtle.digest('SHA-256', buf)
  return Array.from(new Uint8Array(hash))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('').slice(0, 16)
}

export function cacheGet(clave) {
  const item = cache.get(clave)
  if (!item) return null
  if (Date.now() > item.expira) {
    cache.delete(clave)
    return null
  }
  return item.valor
}

export function cacheSet(clave, valor) {
  cache.set(clave, { valor, expira: Date.now() + TTL_MS })
  // Cap basico para no fugar memoria en instancias de larga vida
  if (cache.size > 1000) {
    const firstKey = cache.keys().next().value
    cache.delete(firstKey)
  }
}
