// =============================================================================
// VERDIK · Pagina principal de analisis
// =============================================================================

import { useState, useRef, useEffect } from 'react'
import { Search, RotateCcw, Loader } from 'lucide-react'
import CapturadorMultiformat from '../componentes/analisis/CapturadorMultiformat'
import EjemplosChips from '../componentes/analisis/EjemplosChips'
import TarjetaResultado from '../componentes/forense/TarjetaResultado'
import Boton from '../componentes/ui/Boton'
import Tarjeta from '../componentes/ui/Tarjeta'
import ErrorBoundary from '../componentes/ui/ErrorBoundary'
import { useAnalisis } from '../hooks/useAnalisis'
import { LIMITES, MARCA } from '../utilidades/constantes'

export default function PaginaAnalisis() {
  const [texto, setTexto] = useState('')
  const [archivo, setArchivo] = useState(null)
  const { resultado, cargando, error, progreso, estado, ejecutar, limpiar } = useAnalisis()

  const autoAnalizarRef = useRef(false)

  const puedeAnalizar = (
    (texto.trim().length >= LIMITES.TEXTO_MIN || archivo) && !cargando
  )

  // Efecto: si pidieron auto-analizar y ya hay texto válido, dispara
  useEffect(() => {
    if (autoAnalizarRef.current && puedeAnalizar) {
      autoAnalizarRef.current = false
      handleAnalizar()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [texto, puedeAnalizar])

  const handleTranscripcionLista = () => {
    // Marca que el próximo render con texto válido debe disparar análisis
    autoAnalizarRef.current = true
  }

  const handleAnalizar = async () => {
    if (!puedeAnalizar) return
    try {
      if (archivo) {
        await ejecutar(texto, archivo.base64, archivo.tipo)
      } else {
        await ejecutar(texto)
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleLimpiar = () => {
    setTexto('')
    setArchivo(null)
    limpiar()
  }

  const handleEjemplo = (t) => {
    setTexto(t)
    setArchivo(null)
    limpiar()
  }

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-10">
      {/* HERO */}
      <div className="mb-8 text-center md:text-left">
        <div className="text-[11px] uppercase tracking-wider mb-2" style={{ color: 'var(--text-3)' }}>
          Análisis forense · Código Penal Colombiano
        </div>
        <h1 className="text-2xl md:text-3xl font-bold leading-tight mb-2" style={{ color: 'var(--text)' }}>
          Decodifica la <span style={{ color: 'var(--accent)' }}>intención</span> detrás del lenguaje
        </h1>
        <p className="text-sm md:text-base" style={{ color: 'var(--text-2)' }}>
          {MARCA.tagline} · texto, voz, imagen y PDF
        </p>
      </div>

      {/* GRID 2 COLS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* COLUMNA INPUT */}
        <Tarjeta
          titulo="Captura forense"
          emoji="✍️"
          id={archivo ? `${archivo.formato.toUpperCase()} adjunto` : 'Texto'}
        >
          <CapturadorMultiformat
            texto={texto}
            onTextoChange={setTexto}
            archivo={archivo}
            onArchivoChange={setArchivo}
            onTranscripcionLista={handleTranscripcionLista}
            deshabilitado={cargando}
          />

          {/* Acciones */}
          <div className="flex gap-2 mt-4">
            <Boton
              tipo="primario"
              icono={Search}
              onClick={handleAnalizar}
              deshabilitado={!puedeAnalizar}
              cargando={cargando}
              className="flex-1"
            >
              {cargando ? 'Analizando...' : 'Analizar'}
            </Boton>
            {(texto || archivo || resultado) && (
              <Boton
                tipo="secundario"
                icono={RotateCcw}
                onClick={handleLimpiar}
                deshabilitado={cargando}
              >
                Limpiar
              </Boton>
            )}
          </div>

          {/* Progreso */}
          {cargando && (
            <div className="mt-3">
              <div
                className="h-1 rounded-full overflow-hidden"
                style={{ background: 'var(--border)' }}
              >
                <div
                  className="h-full transition-all duration-300"
                  style={{ background: 'var(--accent)', width: `${progreso}%` }}
                />
              </div>
              {estado && (
                <div className="text-[11px] mt-1.5 flex items-center gap-1.5" style={{ color: 'var(--text-3)' }}>
                  <Loader size={11} className="spinner" />
                  {estado}
                </div>
              )}
            </div>
          )}

          {error && (
            <div
              className="mt-3 rounded-lg p-3 text-sm"
              style={{
                background: 'var(--danger-bg)',
                border: '0.5px solid var(--danger-border)',
                color: 'var(--danger-text)'
              }}
            >
              ❌ {error}
            </div>
          )}

          <div className="mt-4 pt-4" style={{ borderTop: '0.5px solid var(--border)' }}>
            <EjemplosChips onSeleccionar={handleEjemplo} deshabilitado={cargando} />
          </div>
        </Tarjeta>

        {/* COLUMNA RESULTADO */}
        <div>
          {resultado ? (
            <Tarjeta titulo="Veredicto forense" emoji="📋" id={resultado.id}>
              <ErrorBoundary mensaje="Error al mostrar el resultado">
                <TarjetaResultado caso={resultado} />
              </ErrorBoundary>
            </Tarjeta>
          ) : (
            <Tarjeta titulo="Veredicto forense" emoji="📋" id="en espera">
              <div className="text-center py-12">
                <div className="text-4xl mb-3 opacity-60">⏳</div>
                <div className="text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>
                  En espera de input
                </div>
                <div className="text-xs leading-relaxed max-w-xs mx-auto" style={{ color: 'var(--text-3)' }}>
                  Ingresa texto, graba una nota de voz, sube una imagen o PDF para iniciar el análisis forense.
                </div>

                <div
                  className="mt-6 pt-6 grid grid-cols-2 gap-2 max-w-xs mx-auto text-[11px] text-left"
                  style={{ borderTop: '0.5px solid var(--border)' }}
                >
                  {[
                    ['📝', 'Texto plano'],
                    ['🎙️', 'Nota de voz'],
                    ['📸', 'Imágenes'],
                    ['📄', 'PDFs'],
                  ].map(([e, l]) => (
                    <div key={l} className="flex items-center gap-1.5" style={{ color: 'var(--text-2)' }}>
                      <span>{e}</span>
                      <span>{l}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Tarjeta>
          )}
        </div>
      </div>
    </div>
  )
}
