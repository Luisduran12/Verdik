// VERDIK · KPIs principales
import Estadistica from '../ui/Estadistica'

export default function TarjetasKPI({ estadisticas }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <Estadistica
        label="Total casos"
        emoji="📊"
        valor={estadisticas.total}
      />
      <Estadistica
        label="Lesivos"
        emoji="⚠️"
        valor={estadisticas.lesivos}
        color="#dc2626"
      />
      <Estadistica
        label="Limítrofes"
        emoji="🤔"
        valor={estadisticas.revision}
        color="#2563eb"
      />
      <Estadistica
        label="Limpios"
        emoji="✅"
        valor={estadisticas.neutros}
        color="#16a34a"
      />
    </div>
  )
}
