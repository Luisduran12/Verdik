// =============================================================================
// VERDIK - Servicio OCR para extraer texto de capturas de pantalla
// Feature 7: Analisis de imagenes de WhatsApp/Twitter/Instagram
// =============================================================================

import Tesseract from 'tesseract.js'

export async function extraerTextoDeImagen(archivo, onProgreso) {
  const result = await Tesseract.recognize(archivo, 'spa+eng', {
    logger: (m) => {
      if (onProgreso && m.status === 'recognizing text') {
        onProgreso(Math.round(m.progress * 100))
      }
    }
  })

  // Limpiar texto OCR (quitar saltos extraños, espacios dobles)
  const textoLimpio = result.data.text
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]+/g, ' ')
    .trim()

  return {
    texto: textoLimpio,
    confianza: result.data.confidence,
    palabras: result.data.words.length
  }
}

// Convierte una imagen a base64 para guardarla en el reporte
export function imagenABase64(archivo) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(archivo)
  })
}
