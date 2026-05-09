// =============================================================================
// VERDIK · Esquemas de validacion para respuestas de modelos IA
//
// RAZON: Groq y Gemini pueden devolver tipos inesperados (booleanos como strings,
// numeros como strings, campos extra, etc). Usamos coercion agresiva + .passthrough()
// para no rechazar respuestas validas por pequenas discrepancias de tipo.
// =============================================================================

import { z } from 'zod'

// Helper: acepta boolean OR string "true"/"false"
const zBool = z.union([z.boolean(), z.string().transform(v => v === 'true')]).optional()

// Helper: acepta number OR string coercible
const zNum = z.union([z.number(), z.string().transform(Number)]).pipe(z.number())

const zNumRange = (min, max) =>
  zNum.pipe(z.number().min(min).max(max)).catch(0)

export const EsquemaAnalisis = z.object({
  categoria: z.enum(['injuria', 'calumnia', 'odio', 'amenaza', 'acoso', 'limitrofe', 'neutro'])
    .catch('neutro'),
  confianza: zNumRange(0, 100).default(50),
  severidad: zNumRange(0, 5).default(0),
  explicacion: z.string().default('Sin explicación disponible'),
  razonamiento_legal: z.string().optional().default(''),
  fragmentos_problematicos: z.array(z.string()).optional().default([]),
  articulo_aplicable: z.string().optional().default('No aplica'),
  recomendacion: z.string().optional().default(''),
  mapa_calor: z.array(z.object({
    palabra: z.string(),
    nivel: zNumRange(0, 3).default(0)
  })).optional().default([]),
  actores: z.object({
    emisor: z.string().default('no identificable'),
    receptor: z.string().default('no identificable'),
    relacion: z.string().default('no determinable'),
    alcance: z.string().default('individual')
  }).optional().default({
    emisor: 'no identificable',
    receptor: 'no identificable',
    relacion: 'no determinable',
    alcance: 'individual'
  }),
  sarcasmo: z.object({
    detectado: zBool.default(false),
    probabilidad: zNumRange(0, 100).default(0),
    indicios: z.array(z.string()).optional().default([])
  }).optional(),
  version_reescrita: z.string().optional().default(''),
  pena_estimada: z.object({
    aplica: zBool.default(false),
    prision_meses_min: zNum.pipe(z.number().min(0)).catch(0).default(0),
    prision_meses_max: zNum.pipe(z.number().min(0)).catch(0).default(0),
    multa_smlmv_min: zNum.pipe(z.number().min(0)).catch(0).default(0),
    multa_smlmv_max: zNum.pipe(z.number().min(0)).catch(0).default(0),
    agravantes: z.array(z.string()).optional().default([])
  }).optional(),
  // Campos exclusivos de análisis multimodal (imagen / PDF)
  contenido_textual_detectado: zBool.default(true),
  descripcion_visual: z.string().optional().default(''),
  texto_extraido: z.string().optional().default(''),
  contexto_detectado: z.string().optional().default(''),
  hablantes_identificados: z.array(z.string()).optional().default([])
})
  // passthrough: campos extra que Gemini incluya no causan fallo
  .passthrough()

/**
 * Valida y normaliza la respuesta cruda de un modelo IA.
 * Con .catch() en campos críticos nunca debería lanzar, pero si lo hace
 * se loggea el detalle completo para diagnóstico.
 * @param {object} raw - JSON parseado de la respuesta del modelo
 * @returns {object} Datos validados con defaults aplicados
 */
export function parsearAnalisis(raw) {
  const parsed = EsquemaAnalisis.safeParse(raw)
  if (!parsed.success) {
    // Log detallado de TODOS los errores para diagnóstico
    const todos = parsed.error.errors
      .map(e => `[${e.path.join('.')}] ${e.message} (recibido: ${JSON.stringify(e.received ?? '?')})`)
      .join('\n  ')
    console.error(`VERDIK · Zod validation fallida:\n  ${todos}`)
    console.error('VERDIK · Raw recibido:', JSON.stringify(raw).slice(0, 500))
    throw new Error(`Estructura invalida del modelo: ${todos}`)
  }
  return parsed.data
}
