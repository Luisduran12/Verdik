// VERDIK · Chips de ejemplos rapidos
import { TEXTOS_EJEMPLO } from '../../utilidades/textosEjemplo'
import { CATEGORIAS } from '../../utilidades/constantes'

export default function EjemplosChips({ onSeleccionar, deshabilitado = false }) {
  return (
    <div>
      <div className="text-[11px] mb-2 font-medium" style={{ color: 'var(--text-3)' }}>
        💡 Prueba con un ejemplo:
      </div>
      <div className="flex flex-wrap gap-1.5">
        {TEXTOS_EJEMPLO.map((ej) => {
          const cat = CATEGORIAS[ej.categoria.toUpperCase()]
          return (
            <button
              key={ej.id}
              onClick={() => onSeleccionar(ej.texto)}
              disabled={deshabilitado}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] transition-all hover:-translate-y-px disabled:opacity-50"
              style={{
                background: 'var(--surface)',
                border: '0.5px solid var(--border)',
                color: 'var(--text-2)'
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: cat.color }}
              />
              {ej.titulo}
            </button>
          )
        })}
      </div>
    </div>
  )
}
