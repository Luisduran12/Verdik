// VERDIK · Feature 1: Mapa de calor semantico
export default function MapaCalor({ mapaCalor }) {
  if (!mapaCalor || mapaCalor.length === 0) return null
  const hotspots = mapaCalor.filter(p => p.nivel >= 2).length

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-xs font-medium" style={{ color: 'var(--text-2)' }}>
          🌡️ Mapa de calor semántico
        </div>
        <div className="text-[11px]" style={{ color: 'var(--text-3)' }}>
          {hotspots} hotspot{hotspots === 1 ? '' : 's'}
        </div>
      </div>

      <div
        className="p-3 rounded-lg leading-relaxed text-sm"
        style={{
          background: 'var(--surface-2)',
          border: '0.5px solid var(--border)'
        }}
      >
        {mapaCalor.map((item, i) => (
          <span key={i} className={item.nivel > 0 ? `heat-${item.nivel}` : ''}>
            {item.palabra}
            {' '}
          </span>
        ))}
      </div>

      <div className="flex items-center gap-3 text-[10px]" style={{ color: 'var(--text-3)' }}>
        <div className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded heat-1" />
          <span>Leve</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded heat-2" />
          <span>Moderado</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded heat-3" />
          <span>Alto</span>
        </div>
      </div>
    </div>
  )
}
