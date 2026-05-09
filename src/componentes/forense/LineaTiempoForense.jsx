// VERDIK · Feature 8: Linea de tiempo
import { CATEGORIAS } from '../../utilidades/constantes'
import { formatearFechaCorta, formatearHora } from '../../utilidades/formateadores'

export default function LineaTiempoForense({ casos }) {
  if (!casos || casos.length === 0) {
    return (
      <div className="text-center py-8 text-xs" style={{ color: 'var(--text-3)' }}>
        Sin actividad registrada
      </div>
    )
  }

  const ultimos = casos.slice(0, 24).reverse()
  const dias = [...new Set(ultimos.map(c => formatearFechaCorta(c.timestamp)))]

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-xs font-medium" style={{ color: 'var(--text-2)' }}>
          📅 Línea de tiempo forense
        </div>
        <div className="text-[11px]" style={{ color: 'var(--text-3)' }}>
          Últimos {ultimos.length} casos
        </div>
      </div>

      <div
        className="relative rounded-lg p-4"
        style={{ background: 'var(--surface-2)', border: '0.5px solid var(--border)' }}
      >
        <div
          className="absolute left-4 right-4 top-1/2 h-px"
          style={{ background: 'var(--border-2)' }}
        />

        <div className="relative flex justify-between items-center min-h-[80px]">
          {ultimos.map((caso, i) => {
            const cat = CATEGORIAS[caso.categoria.toUpperCase()] || CATEGORIAS.NEUTRO
            const altura = (caso.severidad || 0) * 10 + 6
            const arriba = i % 2 === 0
            return (
              <div
                key={caso.id}
                className="relative group cursor-pointer"
                title={`${cat.nombre} · ${caso.confianza}% · ${formatearHora(caso.timestamp)}`}
              >
                <div
                  className="absolute left-1/2 -translate-x-1/2 w-px"
                  style={{
                    height: `${altura}px`,
                    bottom: arriba ? '50%' : 'auto',
                    top: arriba ? 'auto' : '50%',
                    background: cat.color
                  }}
                />
                <div
                  className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 top-1/2 w-2.5 h-2.5 rounded-full transition-transform group-hover:scale-150"
                  style={{
                    background: cat.color,
                    border: '2px solid var(--surface-2)'
                  }}
                />
              </div>
            )
          })}
        </div>

        {dias.length > 0 && (
          <div className="flex justify-between mt-2 text-[10px]" style={{ color: 'var(--text-3)' }}>
            <span>{dias[0]}</span>
            {dias.length > 1 && <span>{dias[dias.length - 1]}</span>}
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 text-[10px]" style={{ color: 'var(--text-3)' }}>
        {Object.values(CATEGORIAS).map(c => (
          <div key={c.id} className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: c.color }} />
            <span>{c.nombre}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
