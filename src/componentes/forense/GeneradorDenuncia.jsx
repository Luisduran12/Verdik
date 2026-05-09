// VERDIK · Feature 5: Generador de denuncia
import { useState } from 'react'
import { X, FileText } from 'lucide-react'
import Boton from '../ui/Boton'
import { generarDenunciaPDF } from '../../servicios/generadorPDF'

export default function GeneradorDenuncia({ caso, abierto, onCerrar }) {
  const [datos, setDatos] = useState({ nombre: '', identificacion: '', ciudad: '' })
  if (!abierto) return null

  const handleGenerar = async () => {
    await generarDenunciaPDF(caso, datos)
    onCerrar()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)' }}
      onClick={onCerrar}
    >
      <div
        className="rounded-xl p-6 max-w-md w-full"
        style={{
          background: 'var(--surface)',
          border: '0.5px solid var(--border-2)',
          boxShadow: 'var(--shadow-lg)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold flex items-center gap-2" style={{ color: 'var(--text)' }}>
            <span>⚖️</span>
            Generar denuncia formal
          </h3>
          <button
            onClick={onCerrar}
            className="w-8 h-8 rounded-md flex items-center justify-center transition-all hover:scale-110"
            style={{ color: 'var(--text-3)' }}
          >
            <X size={16} />
          </button>
        </div>

        <p className="text-sm mb-4 leading-relaxed" style={{ color: 'var(--text-2)' }}>
          Genera un documento formal con los datos del denunciante y la tipificación legal del caso. Listo para presentar ante la Fiscalía.
        </p>

        <div className="space-y-3 mb-4">
          {[
            { key: 'nombre', label: 'Nombre completo', placeholder: 'Nombre del denunciante' },
            { key: 'identificacion', label: 'Identificación', placeholder: 'Cédula de ciudadanía' },
            { key: 'ciudad', label: 'Ciudad', placeholder: 'Ciudad de presentación' }
          ].map(f => (
            <div key={f.key}>
              <label className="block text-[11px] uppercase tracking-wider mb-1" style={{ color: 'var(--text-3)' }}>
                {f.label}
              </label>
              <input
                type="text"
                value={datos[f.key]}
                onChange={(e) => setDatos({ ...datos, [f.key]: e.target.value })}
                placeholder={f.placeholder}
                className="w-full rounded-md px-3 py-2 text-sm transition-all"
                style={{
                  background: 'var(--surface-2)',
                  border: '0.5px solid var(--border-2)',
                  color: 'var(--text)'
                }}
              />
            </div>
          ))}
        </div>

        <div
          className="rounded-md p-3 mb-4 text-[11px] leading-relaxed"
          style={{
            background: 'var(--warning-bg)',
            border: '0.5px solid var(--warning-border)',
            color: 'var(--warning-text)'
          }}
        >
          ⚠️ Documento de apoyo. No reemplaza asesoría legal profesional.
        </div>

        <div className="flex gap-2 justify-end">
          <Boton tipo="fantasma" onClick={onCerrar}>Cancelar</Boton>
          <Boton tipo="primario" icono={FileText} onClick={handleGenerar}>
            Generar PDF
          </Boton>
        </div>
      </div>
    </div>
  )
}
