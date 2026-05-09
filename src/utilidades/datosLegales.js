// =============================================================================
// VERDIK · Marco legal colombiano
// Codigo Penal (Ley 599 de 2000) + leyes especiales
// =============================================================================

export const ARTICULOS_CP = {
  ART_220: {
    numero: 'Art. 220',
    titulo: 'Injuria',
    norma: 'Codigo Penal Colombiano (Ley 599 de 2000)',
    texto: 'El que haga a otra persona imputaciones deshonrosas, incurrira en prision de dieciseis (16) a cincuenta y cuatro (54) meses y multa de trece punto treinta y tres (13.33) a mil quinientos (1.500) salarios minimos legales mensuales vigentes.',
    elementos: [
      'Imputacion: atribuir un hecho o caracteristica',
      'Deshonrosa: afecta la honra, fama o prestigio de la persona',
      'Dirigida a otra persona: identificada o identificable',
      'Dolo: voluntad consciente de afectar la honra'
    ],
    penaMin: 16,
    penaMax: 54,
    multaMin: 13.33,
    multaMax: 1500
  },
  ART_221: {
    numero: 'Art. 221',
    titulo: 'Calumnia',
    norma: 'Codigo Penal Colombiano (Ley 599 de 2000)',
    texto: 'El que impute falsamente a otro una conducta tipica, incurrira en prision de dieciseis (16) a setenta y dos (72) meses y multa de trece punto treinta y tres (13.33) a mil quinientos (1.500) salarios minimos legales mensuales vigentes.',
    elementos: [
      'Imputacion de conducta tipica (delito)',
      'Falsedad de la imputacion (es lo que la diferencia de la denuncia)',
      'Dirigida a persona determinada o determinable',
      'Dolo: conocimiento de la falsedad'
    ],
    penaMin: 16,
    penaMax: 72,
    multaMin: 13.33,
    multaMax: 1500
  },
  ART_222: {
    numero: 'Art. 222',
    titulo: 'Injuria y calumnia indirectas',
    norma: 'Codigo Penal Colombiano (Ley 599 de 2000)',
    texto: 'A las penas previstas en los articulos anteriores quedara sometido quien publicare, reprodujere, repitiere injuria o calumnia imputada por otro, o quien haga la imputacion de modo impersonal o con las expresiones se dice, se asegura u otra semejante.',
    elementos: [
      'Reproduccion o difusion de injuria/calumnia ajena',
      'Imputacion impersonal o con expresiones evasivas (se dice, se asegura)'
    ],
    penaMin: 16,
    penaMax: 72,
    multaMin: 13.33,
    multaMax: 1500
  },
  ART_347: {
    numero: 'Art. 347',
    titulo: 'Amenazas',
    norma: 'Codigo Penal Colombiano (Ley 599 de 2000)',
    texto: 'El que por cualquier medio apto para difundir el pensamiento atemorice o amenace a una persona, familia, comunidad o institucion, con el proposito de causar alarma, zozobra o terror en la poblacion o en un sector de ella, incurrira por esa sola conducta, en prision de cuatro (4) a ocho (8) anos y multa de trece (13) a setenta y cinco (75) salarios minimos legales mensuales vigentes.',
    elementos: [
      'Anuncio de un mal futuro contra persona, familia, comunidad o institucion',
      'Aptitud del medio para causar zozobra',
      'Dolo de causar alarma o terror'
    ],
    penaMin: 48,
    penaMax: 96,
    multaMin: 13,
    multaMax: 75
  },
  ART_210A: {
    numero: 'Art. 210A',
    titulo: 'Acoso sexual',
    norma: 'Codigo Penal Colombiano - Adicionado por Ley 1257 de 2008',
    texto: 'El que en beneficio suyo o de un tercero y valiendose de su superioridad manifiesta o relaciones de autoridad o de poder, edad, sexo, posicion laboral, social, familiar o economica, acose, persiga, hostigue o asedie fisica o verbalmente, con fines sexuales no consentidos, a otra persona, incurrira en prision de uno (1) a tres (3) anos.',
    elementos: [
      'Conducta de acoso, persecucion, hostigamiento o asedio',
      'Aprovechamiento de superioridad o poder',
      'Fines sexuales no consentidos'
    ],
    penaMin: 12,
    penaMax: 36,
    multaMin: 0,
    multaMax: 0
  },
  LEY_1482: {
    numero: 'Ley 1482/2011',
    titulo: 'Actos de discriminacion y hostigamiento',
    norma: 'Ley antidiscriminacion (modificada por Ley 1752 de 2015)',
    texto: 'Sanciona penalmente los actos de racismo o discriminacion y los actos de hostigamiento por motivos de raza, etnia, religion, nacionalidad, ideologia politica o filosofica, sexo u orientacion sexual, discapacidad y demas razones de discriminacion. El que arbitrariamente impida, obstruya o restrinja el pleno ejercicio de los derechos de las personas, por razon de su raza, nacionalidad, sexo u orientacion sexual, discapacidad y demas razones de discriminacion, incurrira en prision de doce (12) a treinta y seis (36) meses y multa de diez (10) a quince (15) salarios minimos legales mensuales vigentes.',
    elementos: [
      'Acto u omision discriminatorio',
      'Motivado por raza, etnia, religion, sexo, orientacion sexual, discapacidad',
      'Causa hostigamiento o restriccion de derechos',
      'Dolo discriminatorio'
    ],
    penaMin: 12,
    penaMax: 36,
    multaMin: 10,
    multaMax: 15
  }
}

export const ARTICULO_POR_CATEGORIA = {
  injuria: ARTICULOS_CP.ART_220,
  calumnia: ARTICULOS_CP.ART_221,
  odio: ARTICULOS_CP.LEY_1482,
  amenaza: ARTICULOS_CP.ART_347,
  acoso: ARTICULOS_CP.ART_210A,
  limitrofe: null,
  neutro: null
}

// SMLMV en Colombia 2026 (referencia para calculos)
export const SMLMV_COP = 1423500

// Convierte SMLMV a pesos colombianos formateados
export function smlmvAPesos(cantidad) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0
  }).format(cantidad * SMLMV_COP)
}
