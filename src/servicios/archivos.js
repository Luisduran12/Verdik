// VERDIK · Manejo de archivos

export function archivoABase64(archivo) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(archivo)
  })
}

// Verifica si un archivo es valido segun su tipo y tamano
export function validarArchivo(archivo, tipoEsperado, maxMB) {
  if (!archivo) return { valido: false, error: 'No hay archivo' }

  const maxBytes = maxMB * 1024 * 1024
  if (archivo.size > maxBytes) {
    return { valido: false, error: `Archivo demasiado grande (max ${maxMB}MB)` }
  }

  if (tipoEsperado === 'imagen' && !archivo.type.startsWith('image/')) {
    return { valido: false, error: 'Solo se aceptan imagenes' }
  }
  if (tipoEsperado === 'pdf' && archivo.type !== 'application/pdf') {
    return { valido: false, error: 'Solo se aceptan archivos PDF' }
  }
  if (tipoEsperado === 'audio' && !archivo.type.startsWith('audio/') && !archivo.name.match(/\.(mp3|wav|m4a|webm|ogg)$/i)) {
    return { valido: false, error: 'Solo se aceptan archivos de audio' }
  }

  return { valido: true }
}

// Detecta tipo automaticamente
export function detectarTipo(archivo) {
  if (!archivo) return null
  if (archivo.type.startsWith('image/')) return 'imagen'
  if (archivo.type === 'application/pdf') return 'pdf'
  if (archivo.type.startsWith('audio/')) return 'audio'
  if (archivo.type.startsWith('text/')) return 'texto'
  return 'otro'
}
