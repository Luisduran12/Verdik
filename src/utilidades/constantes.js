// =============================================================================
// VERDIK · Constantes globales
// =============================================================================

export const CATEGORIAS = {
  INJURIA: {
    id: 'injuria',
    nombre: 'Injuria',
    nombreCorto: 'INJ',
    emoji: '😠',
    descripcion: 'Imputaciones deshonrosas que afectan la honra',
    color: '#dc2626',
    colorClaro: '#fef2f2',
    colorTexto: '#991b1b',
    articulo: 'Art. 220 C.P.',
    severidad: 4
  },
  CALUMNIA: {
    id: 'calumnia',
    nombre: 'Calumnia',
    nombreCorto: 'CAL',
    emoji: '⚖️',
    descripcion: 'Falsa imputación de un delito',
    color: '#ea580c',
    colorClaro: '#fff7ed',
    colorTexto: '#9a3412',
    articulo: 'Art. 221 C.P.',
    severidad: 5
  },
  ODIO: {
    id: 'odio',
    nombre: 'Discurso de odio',
    nombreCorto: 'ODIO',
    emoji: '🚫',
    descripcion: 'Discriminación por raza, religión, género u origen',
    color: '#b91c1c',
    colorClaro: '#fef2f2',
    colorTexto: '#7f1d1d',
    articulo: 'Ley 1482/2011',
    severidad: 5
  },
  AMENAZA: {
    id: 'amenaza',
    nombre: 'Amenaza',
    nombreCorto: 'AMN',
    emoji: '⚠️',
    descripcion: 'Anuncio de causar un mal a una persona',
    color: '#7c2d12',
    colorClaro: '#fff7ed',
    colorTexto: '#7c2d12',
    articulo: 'Art. 347 C.P.',
    severidad: 5
  },
  ACOSO: {
    id: 'acoso',
    nombre: 'Acoso',
    nombreCorto: 'ACO',
    emoji: '🔁',
    descripcion: 'Conducta reiterada de hostigamiento',
    color: '#9333ea',
    colorClaro: '#faf5ff',
    colorTexto: '#6b21a8',
    articulo: 'Art. 210A C.P.',
    severidad: 4
  },
  LIMITROFE: {
    id: 'limitrofe',
    nombre: 'Limítrofe',
    nombreCorto: 'LIM',
    emoji: '🤔',
    descripcion: 'Caso ambiguo que requiere revisión humana',
    color: '#2563eb',
    colorClaro: '#eff6ff',
    colorTexto: '#1e40af',
    articulo: 'Revisión manual',
    severidad: 2
  },
  NEUTRO: {
    id: 'neutro',
    nombre: 'Sin contenido lesivo',
    nombreCorto: 'OK',
    emoji: '✅',
    descripcion: 'Sin elementos lesivos detectados',
    color: '#16a34a',
    colorClaro: '#f0fdf4',
    colorTexto: '#15803d',
    articulo: 'No aplica',
    severidad: 0
  }
}

export const LIMITES = {
  TEXTO_MIN: 3,
  TEXTO_MAX: 5000,
  HISTORIAL_MAX: 500,
  IMAGEN_MAX_MB: 10,
  PDF_MAX_MB: 20,
  AUDIO_MAX_MB: 25
}

export const RUTAS_API = {
  ANALIZAR: '/api/analizar',
  TRANSCRIBIR: '/api/transcribir',
  SALUD: '/api/salud'
}

export const STORAGE_KEYS = {
  HISTORIAL: 'verdik_historial',
  TEMA: 'verdik_tema'
}

export const MARCA = {
  nombre: 'Verdik',
  tagline: 'Forensic Intelligence',
  version: 'v3.0',
  slogan: 'Decodifica la intención detrás del lenguaje'
}
