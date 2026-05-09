// VERDIK - Metrica con label tecnico

export default function MetricaForense({ label, valor, unidad, color = '#06b6d4', icono: Icono }) {
  return (
    <div className="bg-neural-500/5 border border-contorno-tenue rounded-lg p-3">
      <div className="flex items-center justify-between mb-1.5">
        <span className="font-mono text-[10px] tracking-[0.15em] uppercase text-slate-500">
          {label}
        </span>
        {Icono && <Icono size={12} style={{ color }} />}
      </div>
      <div className="font-mono font-semibold flex items-baseline gap-1">
        <span className="text-xl text-slate-100">{valor}</span>
        {unidad && <span className="text-xs text-slate-500">{unidad}</span>}
      </div>
    </div>
  )
}
