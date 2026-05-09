// VERDIK · Boton
export default function Boton({
  children,
  onClick,
  tipo = 'primario',
  tamano = 'medio',
  icono: Icono,
  cargando = false,
  deshabilitado = false,
  className = '',
  ...props
}) {
  const estilos = {
    primario: { background: 'var(--accent)', color: '#fff', border: 'none' },
    secundario: { background: 'var(--surface)', color: 'var(--text)', border: '0.5px solid var(--border-2)' },
    fantasma: { background: 'transparent', color: 'var(--text-2)', border: 'none' },
    peligro: { background: 'var(--danger-bg)', color: 'var(--danger-text)', border: '0.5px solid var(--danger-border)' }
  }
  const tamanos = {
    pequeno: 'px-3 py-1.5 text-xs',
    medio: 'px-4 py-2 text-sm',
    grande: 'px-5 py-2.5 text-base'
  }

  return (
    <button
      onClick={onClick}
      disabled={deshabilitado || cargando}
      style={estilos[tipo]}
      className={`${tamanos[tamano]} rounded-lg font-medium transition-all duration-150 inline-flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 hover:-translate-y-px ${className}`}
      {...props}
    >
      {cargando ? (
        <span className="spinner inline-block w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full" />
      ) : Icono && <Icono size={14} />}
      <span>{children}</span>
    </button>
  )
}
