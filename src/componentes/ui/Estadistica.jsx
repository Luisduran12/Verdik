// VERDIK · KPI
export default function Estadistica({ label, valor, emoji, tendencia, color }) {
  return (
    <div
      style={{
        background: 'var(--surface)',
        border: '0.5px solid var(--border)',
        borderRadius: '8px'
      }}
      className="p-3 card-hover cursor-pointer"
    >
      <div className="flex items-center gap-2 mb-1">
        {emoji && <span className="text-sm">{emoji}</span>}
        <span className="text-xs" style={{ color: 'var(--text-3)' }}>{label}</span>
      </div>
      <div className="text-xl font-semibold" style={{ color: color || 'var(--text)' }}>
        {valor}
      </div>
      {tendencia && (
        <div className="text-[10px] mt-1" style={{ color: 'var(--success-text)' }}>
          {tendencia}
        </div>
      )}
    </div>
  )
}
