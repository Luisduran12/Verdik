// =============================================================================
// VERDIK · Capturador multimodal
// Acepta: texto, audio (grabacion + archivo), imagen, PDF
// =============================================================================

import { useState, useRef, useEffect } from 'react'
import { Mic, Square, Image as ImageIcon, FileText, X, Upload, Loader, Trash2 } from 'lucide-react'
import { GrabadorAudio, blobABase64 } from '../../servicios/grabador'
import { transcribirAudio } from '../../servicios/api'
import { archivoABase64, validarArchivo } from '../../servicios/archivos'
import { LIMITES } from '../../utilidades/constantes'
import { formatearTamano } from '../../utilidades/formateadores'

const MODOS = [
  { id: 'texto', emoji: '📝', label: 'Texto' },
  { id: 'voz', emoji: '🎙️', label: 'Voz' },
  { id: 'imagen', emoji: '📸', label: 'Imagen' },
  { id: 'pdf', emoji: '📄', label: 'PDF' }
]

export default function CapturadorMultiformat({
  texto,
  onTextoChange,
  archivo,
  onArchivoChange,
  onTranscripcionLista,   // ← NUEVO
  deshabilitado = false
}) {
  const [modo, setModo] = useState('texto')
  const [grabando, setGrabando] = useState(false)
  const [transcribiendo, setTranscribiendo] = useState(false)
  const [duracion, setDuracion] = useState(0)
  const [error, setError] = useState(null)
  const grabadorRef = useRef(null)
  const intervalRef = useRef(null)
  const inputImagenRef = useRef(null)
  const inputPdfRef = useRef(null)
  const inputAudioRef = useRef(null)

  // Cleanup al desmontar
  useEffect(() => {
    return () => {
      if (grabadorRef.current) grabadorRef.current.cancelar()
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [])

  const iniciarGrabacion = async () => {
    setError(null)
    try {
      const grabador = new GrabadorAudio()
      await grabador.iniciar()
      grabadorRef.current = grabador
      setGrabando(true)
      setDuracion(0)
      intervalRef.current = setInterval(() => {
        setDuracion(d => d + 1)
      }, 1000)
    } catch (err) {
      setError(err.message)
    }
  }

  const detenerGrabacion = async () => {
    if (!grabadorRef.current) return
    clearInterval(intervalRef.current)
    setGrabando(false)

    // Validar duración mínima ANTES de mandar a transcribir
    if (duracion < 1) {
      setError('Grabación muy corta. Habla al menos 2 segundos.')
      grabadorRef.current.cancelar()
      grabadorRef.current = null
      setDuracion(0)
      return
    }

    setTranscribiendo(true)
    try {
      const blob = await grabadorRef.current.detener()
      const base64 = await blobABase64(blob)
      const r = await transcribirAudio(base64, blob.type)

      // Validar que Whisper haya detectado voz real
      if (!r.texto?.trim()) {
        throw new Error('No se detectó voz clara en el audio. Intenta de nuevo en un lugar más silencioso.')
      }

      const textoFinal = (texto ? texto + ' ' : '') + r.texto
      onTextoChange(textoFinal)
      // Notificar a la página padre que la transcripción está lista
      onTranscripcionLista?.(textoFinal)
    } catch (err) {
      setError(err.message || 'Error al transcribir audio')
    } finally {
      setTranscribiendo(false)
      grabadorRef.current = null
      setDuracion(0)
    }
  }

  const cancelarGrabacion = () => {
    if (grabadorRef.current) grabadorRef.current.cancelar()
    clearInterval(intervalRef.current)
    setGrabando(false)
    setDuracion(0)
    grabadorRef.current = null
  }

  const manejarArchivoAudio = async (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    const v = validarArchivo(f, 'audio', LIMITES.AUDIO_MAX_MB)
    if (!v.valido) { setError(v.error); return }

    setError(null)
    setTranscribiendo(true)
    try {
      const base64 = await archivoABase64(f)
      const r = await transcribirAudio(base64, f.type)
      // Validar que Whisper haya detectado voz real
      if (!r.texto?.trim()) {
        throw new Error('No se detectó voz en el archivo de audio.')
      }
      const textoFinal = (texto ? texto + ' ' : '') + r.texto
      onTextoChange(textoFinal)
      onTranscripcionLista?.(textoFinal)
    } catch (err) {
      setError(err.message)
    } finally {
      setTranscribiendo(false)
      e.target.value = ''
    }
  }

  const manejarImagen = async (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    const v = validarArchivo(f, 'imagen', LIMITES.IMAGEN_MAX_MB)
    if (!v.valido) { setError(v.error); return }
    setError(null)
    try {
      const base64 = await archivoABase64(f)
      onArchivoChange({
        base64,
        nombre: f.name,
        tipo: f.type,
        tamano: f.size,
        formato: 'imagen'
      })
    } catch (err) {
      setError(err.message)
    }
  }

  const manejarPdf = async (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    const v = validarArchivo(f, 'pdf', LIMITES.PDF_MAX_MB)
    if (!v.valido) { setError(v.error); return }
    setError(null)
    try {
      const base64 = await archivoABase64(f)
      onArchivoChange({
        base64,
        nombre: f.name,
        tipo: f.type,
        tamano: f.size,
        formato: 'pdf'
      })
    } catch (err) {
      setError(err.message)
    }
  }

  const formatearDuracion = (s) => {
    const m = Math.floor(s / 60)
    const seg = s % 60
    return `${m}:${seg.toString().padStart(2, '0')}`
  }

  const longitud = texto.length
  const cercaLimite = longitud > LIMITES.TEXTO_MAX * 0.9

  return (
    <div className="space-y-3">
      {/* Tabs de modo */}
      <div
        className="flex gap-0.5 p-1 rounded-lg"
        style={{ background: 'var(--surface-2)', border: '0.5px solid var(--border)' }}
      >
        {MODOS.map((m) => (
          <button
            key={m.id}
            onClick={() => { setModo(m.id); setError(null) }}
            disabled={deshabilitado}
            className="flex-1 px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center justify-center gap-1.5"
            style={{
              background: modo === m.id ? 'var(--surface)' : 'transparent',
              color: modo === m.id ? 'var(--accent)' : 'var(--text-2)',
              boxShadow: modo === m.id ? 'var(--shadow)' : 'none'
            }}
          >
            <span>{m.emoji}</span>
            {m.label}
          </button>
        ))}
      </div>

      {/* MODO VOZ - controles arriba del textarea */}
      {modo === 'voz' && (
        <div
          className="rounded-lg p-3"
          style={{ background: 'var(--accent-soft)', border: '0.5px solid var(--accent)' }}
        >
          {!grabando && !transcribiendo && (
            <div className="space-y-2">
              <button
                onClick={iniciarGrabacion}
                disabled={deshabilitado}
                className="w-full py-3 rounded-lg flex items-center justify-center gap-2 font-medium transition-all"
                style={{ background: 'var(--accent)', color: '#fff' }}
              >
                <Mic size={16} />
                Comenzar grabación
              </button>
              <div className="flex items-center gap-2 text-[11px]" style={{ color: 'var(--text-3)' }}>
                <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
                <span>o</span>
                <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
              </div>
              <input
                type="file"
                accept="audio/*,.mp3,.wav,.m4a,.webm,.ogg"
                onChange={manejarArchivoAudio}
                ref={inputAudioRef}
                className="hidden"
              />
              <button
                onClick={() => inputAudioRef.current?.click()}
                disabled={deshabilitado}
                className="w-full py-2 rounded-lg flex items-center justify-center gap-2 text-sm transition-all"
                style={{
                  background: 'var(--surface)',
                  color: 'var(--text)',
                  border: '0.5px solid var(--border-2)'
                }}
              >
                <Upload size={14} />
                Subir archivo de audio
              </button>
            </div>
          )}

          {grabando && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full grabando-dot" style={{ background: '#dc2626' }} />
                  <span className="text-sm font-medium" style={{ color: 'var(--text)' }}>
                    Grabando · {formatearDuracion(duracion)}
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={detenerGrabacion}
                  className="flex-1 py-2 rounded-lg flex items-center justify-center gap-2 font-medium text-sm"
                  style={{ background: 'var(--accent)', color: '#fff' }}
                >
                  <Square size={14} />
                  Detener y transcribir
                </button>
                <button
                  onClick={cancelarGrabacion}
                  className="px-3 py-2 rounded-lg text-sm"
                  style={{
                    background: 'var(--surface)',
                    color: 'var(--danger-text)',
                    border: '0.5px solid var(--danger-border)'
                  }}
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}

          {transcribiendo && (
            <div className="flex items-center gap-2 py-2">
              <Loader size={16} className="spinner" style={{ color: 'var(--accent)' }} />
              <span className="text-sm" style={{ color: 'var(--text-2)' }}>
                Transcribiendo audio con Whisper...
              </span>
            </div>
          )}
        </div>
      )}

      {/* MODO IMAGEN */}
      {modo === 'imagen' && !archivo && (
        <div>
          <input
            type="file"
            accept="image/*"
            onChange={manejarImagen}
            ref={inputImagenRef}
            className="hidden"
          />
          <button
            onClick={() => inputImagenRef.current?.click()}
            disabled={deshabilitado}
            className="w-full p-4 rounded-lg flex flex-col items-center gap-2 transition-all"
            style={{
              background: 'var(--surface-2)',
              border: '1.5px dashed var(--border-2)',
              color: 'var(--text-2)'
            }}
          >
            <ImageIcon size={24} style={{ color: 'var(--accent)' }} />
            <div className="text-sm font-medium" style={{ color: 'var(--text)' }}>
              Subir captura de pantalla
            </div>
            <div className="text-[11px]" style={{ color: 'var(--text-3)' }}>
              WhatsApp · Twitter · Instagram · max {LIMITES.IMAGEN_MAX_MB}MB
            </div>
          </button>
        </div>
      )}

      {/* MODO PDF */}
      {modo === 'pdf' && !archivo && (
        <div>
          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={manejarPdf}
            ref={inputPdfRef}
            className="hidden"
          />
          <button
            onClick={() => inputPdfRef.current?.click()}
            disabled={deshabilitado}
            className="w-full p-4 rounded-lg flex flex-col items-center gap-2 transition-all"
            style={{
              background: 'var(--surface-2)',
              border: '1.5px dashed var(--border-2)',
              color: 'var(--text-2)'
            }}
          >
            <FileText size={24} style={{ color: 'var(--accent)' }} />
            <div className="text-sm font-medium" style={{ color: 'var(--text)' }}>
              Subir documento PDF
            </div>
            <div className="text-[11px]" style={{ color: 'var(--text-3)' }}>
              Denuncias · conversaciones · documentos · max {LIMITES.PDF_MAX_MB}MB
            </div>
          </button>
        </div>
      )}

      {/* PREVIEW DE ARCHIVO ADJUNTO */}
      {archivo && (
        <div
          className="rounded-lg p-3 flex items-center gap-3"
          style={{
            background: 'var(--accent-soft)',
            border: '0.5px solid var(--accent)'
          }}
        >
          {archivo.formato === 'imagen' ? (
            <img
              src={archivo.base64}
              alt="preview"
              className="w-16 h-16 object-cover rounded"
              style={{ border: '0.5px solid var(--border)' }}
            />
          ) : (
            <div
              className="w-16 h-16 rounded flex items-center justify-center"
              style={{ background: 'var(--surface)' }}
            >
              <FileText size={28} style={{ color: 'var(--accent)' }} />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate" style={{ color: 'var(--text)' }}>
              {archivo.nombre}
            </div>
            <div className="text-[11px]" style={{ color: 'var(--text-3)' }}>
              {archivo.formato.toUpperCase()} · {formatearTamano(archivo.tamano)}
            </div>
            <div className="text-[10px] mt-1" style={{ color: 'var(--accent)' }}>
              ✓ Listo para análisis multimodal con Gemini
            </div>
            {/* Advertencia para archivos pesados */}
            {archivo.tamano > 5 * 1024 * 1024 && (
              <div className="text-[10px] mt-1 flex items-center gap-1" style={{ color: 'var(--warning-text)' }}>
                ⚠️ Archivo grande ({formatearTamano(archivo.tamano)}). El análisis puede tardar 15-30 segundos.
              </div>
            )}
            {archivo.formato === 'pdf' && archivo.tamano > 10 * 1024 * 1024 && (
              <div className="text-[10px] mt-1" style={{ color: 'var(--danger-text)' }}>
                🚨 PDF muy grande. Considera dividirlo o reducirlo.
              </div>
            )}
          </div>
          <button
            onClick={() => onArchivoChange(null)}
            className="w-7 h-7 rounded-md flex items-center justify-center transition-all hover:scale-110"
            style={{ background: 'var(--surface)', color: 'var(--danger-text)' }}
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* TEXTAREA SIEMPRE VISIBLE */}
      <div>
        <textarea
          value={texto}
          onChange={(e) => onTextoChange(e.target.value)}
          disabled={deshabilitado || transcribiendo}
          placeholder={
            archivo
              ? 'Contexto adicional (opcional)...'
              : modo === 'voz'
                ? 'El texto transcrito aparecerá aquí. También puedes escribir directamente.'
                : 'Pega aquí el texto que quieres analizar...'
          }
          maxLength={LIMITES.TEXTO_MAX}
          rows={archivo ? 3 : 6}
          className="w-full rounded-lg p-3 text-sm transition-all resize-none disabled:opacity-50"
          style={{
            background: 'var(--surface-2)',
            border: '0.5px solid var(--border-2)',
            color: 'var(--text)',
            fontFamily: 'inherit',
            lineHeight: '1.6'
          }}
        />
        <div className="flex justify-between mt-1.5 text-[11px]" style={{ color: 'var(--text-3)' }}>
          <span>{LIMITES.TEXTO_MIN}-{LIMITES.TEXTO_MAX} caracteres</span>
          <span style={cercaLimite ? { color: '#b45309' } : {}}>
            {longitud} / {LIMITES.TEXTO_MAX}
          </span>
        </div>
      </div>

      {error && (
        <div
          className="rounded-lg p-3 text-sm"
          style={{
            background: 'var(--danger-bg)',
            border: '0.5px solid var(--danger-border)',
            color: 'var(--danger-text)'
          }}
        >
          {error}
        </div>
      )}
    </div>
  )
}
