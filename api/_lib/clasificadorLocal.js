// =============================================================================
// VERDIK · Clasificador local de respaldo
// Solo se usa si Groq Y Gemini fallan
// =============================================================================

const PALABRAS_INJURIA = [
  'idiota', 'imbecil', 'estupido', 'estupida', 'tonto', 'tonta', 'pendejo',
  'bruto', 'inutil', 'fracasado', 'fracasada', 'asqueroso', 'asquerosa',
  'repugnante', 'basura', 'desgraciado', 'mediocre', 'patetico', 'patetica',
  'gusano', 'cerdo', 'rata', 'inepto', 'bobo'
]

const PALABRAS_CALUMNIA = [
  'ladron', 'ladrona', 'roba', 'robo', 'asesino', 'asesina', 'mato',
  'estafador', 'estafadora', 'estafa', 'corrupto', 'corrupta',
  'narcotraficante', 'criminal', 'delincuente', 'fraude',
  'pedofilo', 'violador', 'violadora', 'secuestrador', 'soborno', 'sobornar'
]

const PALABRAS_ODIO = [
  'negro de mierda', 'indio sucio', 'maricon', 'judio rata',
  'venezolano basura', 'venezolanos basura', 'inmigrante parasito',
  'musulman terrorista', 'feminazi', 'machorra', 'nazi', 'sudaca'
]

const PALABRAS_AMENAZA = [
  'te voy a matar', 'voy a matar', 'te mato', 'te juro que',
  'te va a ir mal', 'te va a pesar', 'me las vas a pagar',
  'atente a las consecuencias', 'te voy a buscar', 'te vas a arrepentir'
]

const INDICIOS_SARCASMO = [
  'que bueno', 'que lindo', 'genial', 'excelente', 'el mejor',
  'gracias por', 'claro que si', 'obvio que', 'jaja', 'jajaja', 'lol',
  'que maravilla', 'felicitaciones'
]

const PATRONES_IMPUTACION = [
  /\b(es|fue|son|fueron) un[a]? (ladron|asesino|estafador|corrupto|criminal|narco|pedofilo|violador)\b/i,
  /\b(robo|mato|estafo|secuestro|violo) a\b/i,
  /\bcometio (un )?delito\b/i
]

export function clasificarLocal(texto) {
  const textoLower = texto.toLowerCase()

  const conteo = {
    odio: contar(textoLower, PALABRAS_ODIO),
    amenaza: contar(textoLower, PALABRAS_AMENAZA),
    calumnia: contar(textoLower, PALABRAS_CALUMNIA),
    injuria: contar(textoLower, PALABRAS_INJURIA)
  }

  const tieneImputacion = PATRONES_IMPUTACION.some(p => p.test(texto))
  if (tieneImputacion) conteo.calumnia += 2

  const indiciosSarc = INDICIOS_SARCASMO.filter(s => textoLower.includes(s))
  const sarcasmo = {
    detectado: indiciosSarc.length >= 1 && (conteo.calumnia > 0 || conteo.injuria > 0),
    probabilidad: Math.min(indiciosSarc.length * 30, 80),
    indicios: indiciosSarc.slice(0, 3)
  }

  const fragmentos = encontrarFragmentos(texto, [
    ...PALABRAS_ODIO, ...PALABRAS_AMENAZA, ...PALABRAS_CALUMNIA, ...PALABRAS_INJURIA
  ])

  let categoria = 'neutro', confianza = 70, articulo = 'No aplica'
  let recomendacion = 'Ninguna accion requerida'
  let severidad = 0
  let pena = { aplica: false, prision_meses_min: 0, prision_meses_max: 0, multa_smlmv_min: 0, multa_smlmv_max: 0, agravantes: [] }
  let razonamiento = 'Texto sin elementos lesivos detectables segun analisis lexico basico.'

  if (conteo.amenaza >= 1) {
    categoria = 'amenaza'
    confianza = Math.min(60 + conteo.amenaza * 15, 85)
    articulo = 'Art. 347 C.P.'
    recomendacion = 'Reportar a las autoridades inmediatamente. Conservar evidencia.'
    severidad = 5
    pena = { aplica: true, prision_meses_min: 48, prision_meses_max: 96, multa_smlmv_min: 13, multa_smlmv_max: 75, agravantes: [] }
    razonamiento = `El texto contiene expresiones que sugieren un anuncio de mal contra una persona, lo cual encuadra en el tipo penal de amenazas (Art. 347 C.P.).`
  } else if (conteo.odio >= 1) {
    categoria = 'odio'
    confianza = Math.min(60 + conteo.odio * 10, 85)
    articulo = 'Ley 1482/2011'
    recomendacion = 'Eliminar contenido y reportar. Considerar denuncia por discriminacion.'
    severidad = 5
    pena = { aplica: true, prision_meses_min: 12, prision_meses_max: 36, multa_smlmv_min: 10, multa_smlmv_max: 15, agravantes: [] }
    razonamiento = 'Se detectaron expresiones discriminatorias por motivos protegidos (raza, etnia, nacionalidad, orientacion).'
  } else if (conteo.calumnia >= 2 || tieneImputacion) {
    categoria = 'calumnia'
    confianza = Math.min(55 + conteo.calumnia * 8, 80)
    articulo = 'Art. 221 C.P.'
    recomendacion = 'Verificar veracidad de la imputacion. Si es falsa, considerar accion legal.'
    severidad = 4
    pena = { aplica: true, prision_meses_min: 16, prision_meses_max: 72, multa_smlmv_min: 13.33, multa_smlmv_max: 1500, agravantes: [] }
    razonamiento = 'El texto imputa a una persona la comision de un delito. Si dicha imputacion es falsa, configura calumnia.'
  } else if (conteo.injuria >= 2) {
    categoria = 'injuria'
    confianza = Math.min(55 + conteo.injuria * 8, 80)
    articulo = 'Art. 220 C.P.'
    recomendacion = 'Considerar moderacion del contenido o accion civil/penal segun gravedad.'
    severidad = 3
    pena = { aplica: true, prision_meses_min: 16, prision_meses_max: 54, multa_smlmv_min: 13.33, multa_smlmv_max: 1500, agravantes: [] }
    razonamiento = 'El texto contiene imputaciones deshonrosas que afectan la honra de una persona, configurando injuria.'
  } else if (conteo.injuria === 1 || sarcasmo.detectado) {
    categoria = 'limitrofe'
    confianza = 50
    articulo = 'Revision manual'
    recomendacion = 'Caso ambiguo. Se recomienda revision por experto.'
    severidad = 2
    razonamiento = sarcasmo.detectado
      ? 'Se detecta posible sarcasmo. El sarcasmo no esta tipificado per se, pero el contenido subyacente puede ser lesivo.'
      : 'Contiene expresiones cuestionables pero insuficientes para configurar tipo penal claro.'
  }

  return {
    categoria,
    confianza,
    severidad,
    explicacion: razonamiento,
    razonamiento_legal: razonamiento,
    fragmentos_problematicos: fragmentos,
    articulo_aplicable: articulo,
    recomendacion,
    mapa_calor: generarMapaCalor(texto, [
      ...PALABRAS_ODIO, ...PALABRAS_AMENAZA, ...PALABRAS_CALUMNIA, ...PALABRAS_INJURIA
    ]),
    actores: {
      emisor: 'no identificable',
      receptor: detectarReceptor(texto),
      relacion: 'no determinable',
      alcance: 'individual'
    },
    sarcasmo,
    version_reescrita: categoria === 'neutro'
      ? texto
      : 'Para obtener una reescritura inteligente del texto, conecta una API key de Gemini.',
    pena_estimada: pena
  }
}

function contar(texto, palabras) {
  return palabras.reduce((tot, p) => {
    const r = new RegExp(`\\b${p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi')
    const m = texto.match(r)
    return tot + (m ? m.length : 0)
  }, 0)
}

function encontrarFragmentos(texto, palabras) {
  const out = []
  for (const p of palabras) {
    const r = new RegExp(`[^.!?]*\\b${p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b[^.!?]*[.!?]?`, 'gi')
    const m = texto.match(r)
    if (m) out.push(...m.slice(0, 1))
  }
  return [...new Set(out)].slice(0, 3).map(f => f.trim())
}

function generarMapaCalor(texto, palabrasToxicas) {
  const palabras = texto.split(/(\s+)/).filter(p => p.length > 0)
  return palabras.map(p => {
    const limpia = p.toLowerCase().replace(/[^\w\s]/g, '').trim()
    if (!limpia || /^\s+$/.test(p)) return { palabra: p, nivel: 0 }
    const esToxica = palabrasToxicas.some(t => {
      if (t.includes(' ')) return false // multipalabra se ignora aqui
      return limpia === t
    })
    return { palabra: p, nivel: esToxica ? 3 : 0 }
  }).filter(m => !/^\s+$/.test(m.palabra))
}

function detectarReceptor(texto) {
  const grupo = texto.match(/\b(esos|todos los|aquellos|los) (\w+)/i)
  if (grupo) return `grupo: ${grupo[2]}`
  const persona = texto.match(/\b[A-Z][a-z]+ [A-Z][a-z]+\b/)
  if (persona) return `persona: ${persona[0]}`
  return 'no identificable'
}
