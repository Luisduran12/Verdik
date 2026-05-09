// VERDIK · Feature 6: Sarcasmo
export default function DetectorSarcasmo({ sarcasmo }) {
  if (!sarcasmo) return null
  const detectado = sarcasmo.detectado
  const prob = sarcasmo.probabilidad || 0

  return (
    <div className="space-y-2.5">
      <div className="text-xs font-medium" style={{ color: 'var(--text-2)' }}>
        🎭 Análisis de tono
      </div>

      <div
        className="rounded-lg p-3"
        style={{
          background: detectado ? 'var(--warning-bg)' : 'var(--surface-2)',
          border: `0.5px solid ${detectado ? 'var(--warning-border)' : 'var(--border)'}`
        }}
      >
        <div className="flex items-start gap-2 mb-2">
          <span className="text-base">{detectado ? '⚠️' : '✓'}</span>
          <div className="flex-1">
            <div className="text-sm font-medium" style={{ color: 'var(--text)' }}>
              {detectado ? 'Posible sarcasmo o ironía detectada' : 'No se detecta sarcasmo aparente'}
            </div>
            <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-3)' }}>
              Probabilidad: <strong>{prob}%</strong>
            </div>
          </div>
        </div>

        <div className="h-1 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${prob}%`,
              background: detectado ? 'var(--warning-text)' : 'var(--text-3)'
            }}
          />
        </div>

        {sarcasmo.indicios?.length > 0 && (
          <div className="mt-2.5 pt-2.5" style={{ borderTop: '0.5px solid var(--border)' }}>
            <div className="text-[10px] uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-3)' }}>
              Indicios detectados
            </div>
            <div className="flex flex-wrap gap-1">
              {sarcasmo.indicios.map((ind, i) => (
                <span
                  key={i}
                  className="text-[11px] px-2 py-0.5 rounded-full italic"
                  style={{ background: 'var(--surface)', color: 'var(--text-2)' }}
                >
                  "{ind}"
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
