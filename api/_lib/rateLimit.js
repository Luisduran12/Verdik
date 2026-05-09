// =============================================================================
// VERDIK · Rate limiting in-memory por IP
//
// LIMITACION CONOCIDA: en entornos serverless (Vercel), cada cold start
// reinicia el Map. Esto significa que el rate limit es "best-effort" y no
// sobrevive entre instancias. Para produccion real con multiples usuarios
// concurrentes, migrar a Upstash Redis (free tier: 10,000 comandos/dia).
//
// Aun asi, protege contra:
// - Bots simples que martillan el endpoint
// - Usuarios que pegan refresh en bucle
// - Scrapers basicos
// =============================================================================

const buckets = new Map()

/**
 * Evalua si una IP puede hacer otra peticion.
 * @param {object} req - request de Vercel/Express
 * @param {object} opciones
 * @param {number} opciones.max - peticiones maximas por ventana (default 20)
 * @param {number} opciones.ventanaMs - duracion de la ventana en ms (default 60s)
 * @returns {{ permitido: boolean, restantes: number, resetEn: number }}
 */
export function rateLimit(req, { max = 20, ventanaMs = 60_000 } = {}) {
  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim()
          || req.headers['x-real-ip']
          || 'desconocida'
  const ahora = Date.now()
  const bucket = buckets.get(ip) || { count: 0, resetEn: ahora + ventanaMs }

  // Si la ventana expiro, resetear contador
  if (ahora > bucket.resetEn) {
    bucket.count = 0
    bucket.resetEn = ahora + ventanaMs
  }
  bucket.count++
  buckets.set(ip, bucket)

  // Limpieza periodica para no fugar memoria en instancias de larga vida
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) {
      if (ahora > v.resetEn) buckets.delete(k)
    }
  }

  return {
    permitido: bucket.count <= max,
    restantes: Math.max(0, max - bucket.count),
    resetEn: bucket.resetEn
  }
}
