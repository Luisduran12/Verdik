// VERDIK · Tabla de historial
import { useState } from 'react'
import { Trash2, Download, ChevronDown, ChevronUp, Search } from 'lucide-react'
import Pildora from '../ui/Pildora'
import Boton from '../ui/Boton'
import { CATEGORIAS } from '../../utilidades/constantes'
import { formatearFecha, truncar } from '../../utilidades/formateadores'
import { generarReportePDF } from '../../servicios/generadorPDF'

export default function TablaCasos({ casos, onEliminar }) {
  const [busqueda, setBusqueda] = useState('')
  const [filtroCat, setFiltroCat] = useState('todas')
  const [expandido, setExpandido] = useState(null)

  const filtrados = casos.filter(c => {
    if (filtroCat !== 'todas' && c.categoria !== filtroCat) return false
    if (busqueda && !(c.texto || '').toLowerCase().includes(busqueda.toLowerCase())) return false
    return true
  })

  return (
    <div className="space-y-3">
      {/* Filtros */}
      <div className="flex flex-col md:flex-row gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-3)' }} />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar en el archivo..."
            aria-label="Buscar en el archivo de casos"
            className="w-full pl-9 pr-3 py-2 rounded-md text-sm"
            style={{
              background: 'var(--surface-2)',
              border: '0.5px solid var(--border-2)',
              color: 'var(--text)'
            }}
          />
        </div>
        <select
          value={filtroCat}
          onChange={(e) => setFiltroCat(e.target.value)}
          className="px-3 py-2 rounded-md text-sm"
          style={{
            background: 'var(--surface-2)',
            border: '0.5px solid var(--border-2)',
            color: 'var(--text)'
          }}
        >
          <option value="todas">Todas las categorías</option>
          {Object.values(CATEGORIAS).map(c => (
            <option key={c.id} value={c.id}>{c.emoji} {c.nombre}</option>
          ))}
        </select>
      </div>

      {/* Resultados */}
      {filtrados.length === 0 ? (
        <div
          className="text-center py-12 rounded-lg text-sm"
          style={{ background: 'var(--surface-2)', color: 'var(--text-3)' }}
        >
          {casos.length === 0 ? 'No hay casos en el archivo' : 'Sin resultados con esos filtros'}
        </div>
      ) : (
        <div className="space-y-2">
          {filtrados.map(caso => (
            <div
              key={caso.id}
              className="rounded-lg overflow-hidden card-hover"
              style={{
                background: 'var(--surface)',
                border: '0.5px solid var(--border)'
              }}
            >
              <button
                onClick={() => setExpandido(expandido === caso.id ? null : caso.id)}
                className="w-full p-3 flex items-center gap-3 text-left transition-all"
                aria-expanded={expandido === caso.id}
                aria-controls={`detalle-${caso.id}`}
              >
                <Pildora categoria={caso.categoria} tamano="pequeno" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate" style={{ color: 'var(--text)' }}>
                    {truncar(caso.texto || '[archivo]', 80)}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5 text-[10px]" style={{ color: 'var(--text-3)' }}>
                    <span className="font-mono">{caso.id}</span>
                    <span>·</span>
                    <span>{formatearFecha(caso.timestamp)}</span>
                    <span>·</span>
                    <span>{caso.confianza}%</span>
                  </div>
                </div>
                {expandido === caso.id
                  ? <ChevronUp size={16} style={{ color: 'var(--text-3)' }} />
                  : <ChevronDown size={16} style={{ color: 'var(--text-3)' }} />
                }
              </button>

              {expandido === caso.id && (
                <div
                  id={`detalle-${caso.id}`}
                  className="p-3 space-y-2 text-xs"
                  style={{
                    borderTop: '0.5px solid var(--border)',
                    background: 'var(--surface-2)'
                  }}
                >
                  {caso.texto && (
                    <div>
                      <div className="font-medium mb-1" style={{ color: 'var(--text-3)' }}>Texto:</div>
                      <p className="italic" style={{ color: 'var(--text)' }}>"{caso.texto}"</p>
                    </div>
                  )}
                  {caso.razonamiento_legal && (
                    <div>
                      <div className="font-medium mb-1" style={{ color: 'var(--text-3)' }}>Razonamiento:</div>
                      <p style={{ color: 'var(--text-2)' }}>{caso.razonamiento_legal}</p>
                    </div>
                  )}
                  {caso.recomendacion && (
                    <div>
                      <div className="font-medium mb-1" style={{ color: 'var(--text-3)' }}>Recomendación:</div>
                      <p style={{ color: 'var(--text-2)' }}>{caso.recomendacion}</p>
                    </div>
                  )}
                  <div className="flex gap-2 pt-2" style={{ borderTop: '0.5px solid var(--border)' }}>
                    <Boton
                      tipo="secundario"
                      tamano="pequeno"
                      icono={Download}
                      onClick={async () => await generarReportePDF(caso)}
                    >
                      PDF
                    </Boton>
                    <Boton
                      tipo="peligro"
                      tamano="pequeno"
                      icono={Trash2}
                      onClick={() => {
                        if (confirm('¿Eliminar este caso?')) onEliminar(caso.id)
                      }}
                    >
                      Eliminar
                    </Boton>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="text-[11px] text-center pt-2" style={{ color: 'var(--text-3)' }}>
        {filtrados.length} de {casos.length} casos
      </div>
    </div>
  )
}
