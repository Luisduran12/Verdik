// =============================================================================
// VERDIK · Tarjeta de resultado forense
// Integra TODAS las features: veredicto, mapa de calor, pena, actores, sarcasmo,
// comparador, recomendacion, generador de denuncia
// =============================================================================

import { useState } from 'react'
import { FileText, Download, ChevronDown, ChevronUp, Sparkles } from 'lucide-react'
import { CATEGORIAS } from '../../utilidades/constantes'
import { ARTICULO_POR_CATEGORIA } from '../../utilidades/datosLegales'
import { generarReportePDF } from '../../servicios/generadorPDF'
import Boton from '../ui/Boton'
import MapaCalor from './MapaCalor'
import ComparadorVersiones from './ComparadorVersiones'
import PenaEstimada from './PenaEstimada'
import AnalisisActores from './AnalisisActores'
import DetectorSarcasmo from './DetectorSarcasmo'
import GeneradorDenuncia from './GeneradorDenuncia'

export default function TarjetaResultado({ caso }) {
  const [denunciaAbierta, setDenunciaAbierta] = useState(false)
  const [seccionAbierta, setSeccionAbierta] = useState({
    mapaCalor: true,
    actores: true,
    sarcasmo: false,
    comparador: false,
    pena: true
  })

  if (!caso) return null

  const cat = CATEGORIAS[caso.categoria.toUpperCase()] || CATEGORIAS.NEUTRO
  const articulo = ARTICULO_POR_CATEGORIA[caso.categoria]
  const esLesivo = ['injuria', 'calumnia', 'odio', 'amenaza', 'acoso'].includes(caso.categoria)

  const toggle = (k) => setSeccionAbierta({ ...seccionAbierta, [k]: !seccionAbierta[k] })

  return (
    <div className="space-y-4 fade-in">
      {/* GUARD: archivo sin texto analizable */}
      {caso.tieneArchivo && caso.contenido_textual_detectado === false && (
        <div
          className="rounded-xl p-5"
          style={{
            background: 'var(--warning-bg)',
            border: '0.5px solid var(--warning-border)'
          }}
        >
          <div className="flex items-start gap-3">
            <span className="text-2xl">⚠️</span>
            <div className="flex-1">
              <h3 className="font-semibold text-base mb-1" style={{ color: 'var(--warning-text)' }}>
                Sin texto analizable
              </h3>
              {caso.descripcion_visual && (
                <p className="text-sm font-medium mb-2" style={{ color: 'var(--text)' }}>
                  🔍 {caso.descripcion_visual}
                </p>
              )}
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text)' }}>
                {caso.explicacion || 'No se detectó contenido textual en el archivo.'}
              </p>
              <p className="text-xs mt-2 leading-relaxed" style={{ color: 'var(--text-2)' }}>
                💡 Sube capturas de chats (WhatsApp, Telegram, DM), posts de redes sociales, o documentos con texto legible.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* DESCRIPCIÓN VISUAL: archivo con texto detectado */}
      {caso.tieneArchivo && caso.contenido_textual_detectado !== false && caso.descripcion_visual && (
        <div
          className="rounded-lg px-4 py-3 text-sm flex items-start gap-2"
          style={{
            background: 'var(--accent-soft)',
            border: '0.5px solid var(--accent-2)',
            color: 'var(--text-2)'
          }}
        >
          <span className="mt-0.5 shrink-0">🔍</span>
          <div>
            <span className="font-medium" style={{ color: 'var(--text)' }}>Contenido detectado: </span>
            {caso.descripcion_visual}
            {caso.texto_extraido && (
              <details className="mt-2">
                <summary className="cursor-pointer text-xs font-medium" style={{ color: 'var(--accent)' }}>
                  Ver texto extraído ({caso.texto_extraido.length} caracteres)
                </summary>
                <pre className="mt-2 text-xs leading-relaxed whitespace-pre-wrap font-mono p-2 rounded"
                  style={{ background: 'var(--surface-2)', color: 'var(--text)' }}>
                  {caso.texto_extraido}
                </pre>
              </details>
            )}
          </div>
        </div>
      )}

      {/* VEREDICTO PRINCIPAL · solo si hay análisis real */}
      {!(caso.tieneArchivo && caso.contenido_textual_detectado === false) && (
        <>
          <div
            className="rounded-xl p-5"
            style={{
              background: cat.colorClaro,
              border: `0.5px solid ${cat.color}`
            }}
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="text-[10px] uppercase tracking-wider mb-1" style={{ color: cat.colorTexto, opacity: 0.8 }}>
                  Veredicto forense
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">{cat.emoji}</span>
                  <h2 className="text-2xl font-bold" style={{ color: cat.colorTexto }}>
                    {cat.nombre}
                  </h2>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold leading-none" style={{ color: cat.colorTexto }}>
                  {caso.confianza}%
                </div>
                <div className="text-[10px] uppercase tracking-wider mt-1" style={{ color: cat.colorTexto, opacity: 0.8 }}>
                  Confianza
                </div>
              </div>
            </div>

            {/* Severidad */}
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[10px] uppercase tracking-wider" style={{ color: cat.colorTexto, opacity: 0.8 }}>
                Severidad
              </span>
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map(n => (
                  <div
                    key={n}
                    className="w-5 h-1.5 rounded-full"
                    style={{
                      background: n <= caso.severidad ? cat.color : 'rgba(0,0,0,0.1)'
                    }}
                  />
                ))}
              </div>
              <span className="text-xs font-mono" style={{ color: cat.colorTexto }}>
                {caso.severidad}/5
              </span>
            </div>

            <p className="text-sm leading-relaxed" style={{ color: cat.colorTexto }}>
              {caso.explicacion}
            </p>

            {/* Razonamiento legal */}
            {caso.razonamiento_legal && caso.razonamiento_legal !== caso.explicacion && (
              <div
                className="mt-3 pt-3 text-xs leading-relaxed"
                style={{ borderTop: `0.5px solid ${cat.color}40`, color: cat.colorTexto, opacity: 0.85 }}
              >
                <strong>📖 Razonamiento legal:</strong> {caso.razonamiento_legal}
              </div>
            )}
          </div>

          {/* INFO DEL MOTOR */}
          <div
            className="rounded-lg p-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px]"
            style={{
              background: 'var(--surface-2)',
              border: '0.5px solid var(--border)',
              color: 'var(--text-3)'
            }}
          >
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--success-text)' }} />
              <span>Motor: <strong style={{ color: 'var(--text-2)' }}>{caso.motor || 'desconocido'}</strong></span>
            </div>
            {caso.motor_validacion && (
              <div className="flex items-center gap-1.5">
                <Sparkles size={10} />
                <span>Validado por <strong style={{ color: 'var(--text-2)' }}>{caso.motor_validacion}</strong></span>
              </div>
            )}
            {caso.tiempo_ms && (
              <span>⏱ {caso.tiempo_ms}ms</span>
            )}
            <span className="font-mono">ID: {caso.id}</span>
          </div>

          {/* CONTEXTO MULTIMODAL si vino de archivo */}
          {caso.tieneArchivo && caso.texto_extraido && (
            <div
              className="rounded-lg p-3"
              style={{ background: 'var(--accent-soft)', border: '0.5px solid var(--accent)' }}
            >
              <div className="text-[11px] font-medium mb-1.5 flex items-center gap-1" style={{ color: 'var(--accent)' }}>
                <Sparkles size={11} /> Texto extraído del archivo
              </div>
              <p className="text-xs italic leading-relaxed" style={{ color: 'var(--text)' }}>
                "{caso.texto_extraido}"
              </p>
              {caso.contexto_detectado && (
                <div className="text-[10px] mt-1.5" style={{ color: 'var(--text-3)' }}>
                  Contexto: {caso.contexto_detectado}
                </div>
              )}
            </div>
          )}

          {/* MAPA DE CALOR (acordeon) */}
          {caso.mapa_calor?.length > 0 && (
            <Seccion
              titulo="Mapa de calor semántico"
              abierta={seccionAbierta.mapaCalor}
              onToggle={() => toggle('mapaCalor')}
            >
              <MapaCalor mapaCalor={caso.mapa_calor} />
            </Seccion>
          )}

          {/* FRAGMENTOS PROBLEMATICOS */}
          {caso.fragmentos_problematicos?.length > 0 && (
            <div
              className="rounded-lg p-3"
              style={{
                background: 'var(--warning-bg)',
                border: '0.5px solid var(--warning-border)'
              }}
            >
              <div className="text-xs font-medium mb-2" style={{ color: 'var(--warning-text)' }}>
                🎯 Fragmentos identificados
              </div>
              <ul className="space-y-1.5">
                {caso.fragmentos_problematicos.map((f, i) => (
                  <li
                    key={i}
                    className="text-xs italic pl-3 border-l-2 leading-relaxed"
                    style={{ color: 'var(--text)', borderColor: 'var(--warning-text)' }}
                  >
                    "{f}"
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* ACTORES (acordeon) */}
          {caso.actores && (
            <Seccion
              titulo="Análisis de actores"
              abierta={seccionAbierta.actores}
              onToggle={() => toggle('actores')}
            >
              <AnalisisActores actores={caso.actores} />
            </Seccion>
          )}

          {/* SARCASMO (acordeon) */}
          {caso.sarcasmo && (
            <Seccion
              titulo="Detección de tono"
              abierta={seccionAbierta.sarcasmo}
              onToggle={() => toggle('sarcasmo')}
              badge={caso.sarcasmo.detectado ? 'Detectado' : null}
            >
              <DetectorSarcasmo sarcasmo={caso.sarcasmo} />
            </Seccion>
          )}

          {/* COMPARADOR (acordeon) */}
          {caso.version_reescrita && esLesivo && (
            <Seccion
              titulo="Reformulación legal"
              abierta={seccionAbierta.comparador}
              onToggle={() => toggle('comparador')}
            >
              <ComparadorVersiones
                original={caso.texto || caso.texto_extraido || ''}
                reescrito={caso.version_reescrita}
              />
            </Seccion>
          )}

          {/* PENA ESTIMADA */}
          {esLesivo && caso.pena_estimada && (
            <Seccion
              titulo="Pena estimada"
              abierta={seccionAbierta.pena}
              onToggle={() => toggle('pena')}
            >
              <PenaEstimada pena={caso.pena_estimada} articulo={caso.articulo_aplicable} />
            </Seccion>
          )}

          {/* RECOMENDACION */}
          {caso.recomendacion && (
            <div
              className="rounded-lg p-3"
              style={{
                background: 'var(--accent-soft)',
                border: '0.5px solid var(--accent)'
              }}
            >
              <div className="text-xs font-medium mb-1" style={{ color: 'var(--accent)' }}>
                💡 Recomendación
              </div>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text)' }}>
                {caso.recomendacion}
              </p>
            </div>
          )}

          {/* MARCO LEGAL */}
          {articulo && (
            <details
              className="rounded-lg p-3 cursor-pointer"
              style={{ background: 'var(--surface-2)', border: '0.5px solid var(--border)' }}
            >
              <summary className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
                📚 {articulo.numero} · {articulo.titulo}
              </summary>
              <div className="mt-2 pt-2 text-xs leading-relaxed" style={{ color: 'var(--text-2)', borderTop: '0.5px solid var(--border)' }}>
                <p className="italic mb-2">{articulo.norma}</p>
                <p>{articulo.texto}</p>
                {articulo.elementos?.length > 0 && (
                  <div className="mt-2">
                    <div className="font-medium mb-1" style={{ color: 'var(--text)' }}>Elementos del tipo:</div>
                    <ul className="list-disc list-inside space-y-0.5">
                      {articulo.elementos.map((e, i) => <li key={i}>{e}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            </details>
          )}

          {/* ACCIONES */}
          <div
            className="flex flex-wrap gap-2 pt-3"
            style={{ borderTop: '0.5px solid var(--border)' }}
          >
            <Boton
              tipo="secundario"
              icono={Download}
              tamano="pequeno"
              onClick={async () => await generarReportePDF(caso)}
            >
              Reporte PDF
            </Boton>
            {esLesivo && (
              <Boton
                tipo="primario"
                icono={FileText}
                tamano="pequeno"
                onClick={() => setDenunciaAbierta(true)}
              >
                Generar denuncia
              </Boton>
            )}
          </div>
        </>
      )}

      <GeneradorDenuncia
        caso={caso}
        abierto={denunciaAbierta}
        onCerrar={() => setDenunciaAbierta(false)}
      />
    </div>
  )
}

// Seccion colapsable reutilizable
function Seccion({ titulo, abierta, onToggle, badge, children }) {
  return (
    <div
      className="rounded-lg overflow-hidden"
      style={{
        background: 'var(--surface)',
        border: '0.5px solid var(--border)'
      }}
    >
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-3 transition-all hover:bg-opacity-50"
        style={{ background: abierta ? 'var(--surface-2)' : 'transparent' }}
      >
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium" style={{ color: 'var(--text)' }}>{titulo}</span>
          {badge && (
            <span
              className="text-[10px] px-1.5 py-0.5 rounded-full"
              style={{ background: 'var(--warning-bg)', color: 'var(--warning-text)' }}
            >
              {badge}
            </span>
          )}
        </div>
        {abierta
          ? <ChevronUp size={14} style={{ color: 'var(--text-3)' }} />
          : <ChevronDown size={14} style={{ color: 'var(--text-3)' }} />
        }
      </button>
      {abierta && (
        <div className="p-3 pt-0">
          {children}
        </div>
      )}
    </div>
  )
}
