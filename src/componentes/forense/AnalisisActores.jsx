// VERDIK · Feature 4: Multi-actor
export default function AnalisisActores({ actores }) {
  if (!actores) return null

  const items = [
    { label: 'Emisor', valor: actores.emisor || 'desconocido', emoji: '👤' },
    { label: 'Receptor', valor: actores.receptor || 'no identificable', emoji: '🎯' },
    { label: 'Relación', valor: actores.relacion || 'no determinable', emoji: '🔗' },
    { label: 'Alcance', valor: actores.alcance || 'individual', emoji: '🌐' }
  ]

  return (
    <div className="space-y-3">
      <div className="text-xs font-medium" style={{ color: 'var(--text-2)' }}>
        👥 Análisis de actores
      </div>
      <div className="grid grid-cols-2 gap-2">
        {items.map(item => (
          <div
            key={item.label}
            className="rounded-lg p-2.5"
            style={{ background: 'var(--surface-2)', border: '0.5px solid var(--border)' }}
          >
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-xs">{item.emoji}</span>
              <span className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
                {item.label}
              </span>
            </div>
            <div className="text-xs truncate" title={item.valor} style={{ color: 'var(--text)' }}>
              {item.valor}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
