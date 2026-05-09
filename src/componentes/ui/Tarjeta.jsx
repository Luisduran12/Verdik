// VERDIK · Tarjeta base
export default function Tarjeta({
  children,
  titulo,
  emoji,
  id,
  accion,
  className = '',
  hover = false
}) {
  return (
    <div
      style={{
        background: 'var(--surface)',
        border: '0.5px solid var(--border)',
        borderRadius: '12px'
      }}
      className={`p-5 ${hover ? 'card-hover' : ''} ${className}`}
    >
      {(titulo || accion) && (
        <div
          className="flex items-center justify-between mb-4 pb-3"
          style={{ borderBottom: '0.5px solid var(--border)' }}
        >
          <div className="flex items-center gap-2">
            {emoji && <span className="text-base">{emoji}</span>}
            {titulo && (
              <h3
                className="text-sm font-semibold"
                style={{ color: 'var(--text)' }}
              >
                {titulo}
              </h3>
            )}
          </div>
          <div className="flex items-center gap-2">
            {id && (
              <span
                className="text-xs font-mono"
                style={{ color: 'var(--text-3)' }}
              >
                {id}
              </span>
            )}
            {accion}
          </div>
        </div>
      )}
      {children}
    </div>
  )
}
