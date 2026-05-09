// VERDIK - Panel con estilo forense

export default function Panel({
  children,
  titulo,
  id,
  icono: Icono,
  accion,
  variante = 'default',
  className = ''
}) {
  const variantes = {
    default: 'glass border-contorno-tenue',
    cian: 'glass border-cian-500/30',
    neural: 'glass border-neural-500/30',
    critico: 'glass border-red-500/30'
  }

  return (
    <div className={`${variantes[variante]} rounded-xl p-5 relative overflow-hidden ${className}`}>
      {(titulo || accion) && (
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-contorno-tenue">
          {titulo && (
            <div className="flex items-center gap-2">
              {Icono && <Icono size={14} className="text-neural-400" />}
              <h3 className="font-mono text-xs tracking-[0.15em] uppercase text-neural-400 font-medium">
                {titulo}
              </h3>
            </div>
          )}
          <div className="flex items-center gap-3">
            {id && (
              <span className="font-mono text-[10px] text-slate-500 tracking-wider">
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
