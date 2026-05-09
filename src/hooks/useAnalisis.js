// VERDIK · Hook de analisis
import { useState } from 'react'
import { analizarTexto, analizarArchivo } from '../servicios/api'
import { guardarCaso } from '../servicios/almacenamiento'
import { generarId } from '../utilidades/formateadores'

export function useAnalisis() {
  const [resultado, setResultado] = useState(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(null)
  const [progreso, setProgreso] = useState(0)
  const [estado, setEstado] = useState('')

  const ejecutar = async (texto, archivoBase64 = null, mimeType = null) => {
    setCargando(true)
    setError(null)
    setResultado(null)
    setProgreso(15)

    try {
      let respuesta

      if (archivoBase64) {
        setEstado('Procesando archivo con Gemini multimodal...')
        setProgreso(40)
        respuesta = await analizarArchivo(archivoBase64, mimeType, texto)
      } else {
        setEstado('Analizando con Groq · LLama 3.3...')
        setProgreso(40)
        respuesta = await analizarTexto(texto)
        setEstado('Validando con Gemini...')
        setProgreso(80)
      }

      setProgreso(95)
      const caso = {
        id: generarId(),
        timestamp: new Date().toISOString(),
        texto: texto || respuesta.texto_extraido || '',
        tieneArchivo: !!archivoBase64,
        tipoArchivo: mimeType,
        ...respuesta
      }
      setResultado(caso)
      await guardarCaso(caso)
      setProgreso(100)
      return caso
    } catch (err) {
      setError(err.message || 'Error desconocido')
      throw err
    } finally {
      setTimeout(() => {
        setCargando(false)
        setProgreso(0)
        setEstado('')
      }, 200)
    }
  }

  const limpiar = () => {
    setResultado(null)
    setError(null)
  }

  return { resultado, cargando, error, progreso, estado, ejecutar, limpiar }
}
