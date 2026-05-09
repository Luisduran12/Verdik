// VERDIK · Pagina Metricas
import TarjetasKPI from '../componentes/graficas/TarjetasKPI'
import GraficaDistribucion from '../componentes/graficas/GraficaDistribucion'
import GraficaSeveridad from '../componentes/graficas/GraficaSeveridad'
import LineaTiempoForense from '../componentes/forense/LineaTiempoForense'
import Tarjeta from '../componentes/ui/Tarjeta'
import { useHistorial } from '../hooks/useHistorial'

export default function PaginaMetricas() {
  const { casos, estadisticas, cargando } = useHistorial()

  if (cargando) {
    return (
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-10 text-center">
        <div className="text-sm" style={{ color: 'var(--text-3)' }}>Cargando métricas...</div>
      </div>
    )
  }

  if (casos.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-10">
        <Tarjeta>
          <div className="text-center py-16">
            <div className="text-4xl mb-3 opacity-60">📊</div>
            <div className="text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>
              Sin datos para visualizar
            </div>
            <div className="text-xs" style={{ color: 'var(--text-3)' }}>
              Realiza tu primer análisis para ver métricas aquí.
            </div>
          </div>
        </Tarjeta>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-10 space-y-6">
      <div>
        <div className="text-[11px] uppercase tracking-wider mb-2" style={{ color: 'var(--text-3)' }}>
          Dashboard
        </div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>
          Métricas operacionales
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-2)' }}>
          Estadísticas de los {casos.length} casos analizados
        </p>
      </div>

      <TarjetasKPI estadisticas={estadisticas} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Tarjeta titulo="Distribución por categoría" emoji="🥧">
          <GraficaDistribucion porCategoria={estadisticas.porCategoria} />
        </Tarjeta>

        <Tarjeta titulo="Severidad promedio" emoji="📊">
          <GraficaSeveridad casos={casos} />
        </Tarjeta>
      </div>

      <Tarjeta titulo="Línea de tiempo" emoji="📅">
        <LineaTiempoForense casos={casos} />
      </Tarjeta>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="text-center p-3 rounded-lg" style={{ background: 'var(--surface-2)', border: '0.5px solid var(--border)' }}>
          <div className="text-2xl font-bold" style={{ color: 'var(--accent)' }}>
            {estadisticas.confianzaPromedio}%
          </div>
          <div className="text-[11px] mt-1" style={{ color: 'var(--text-3)' }}>
            Confianza promedio
          </div>
        </div>
        <div className="text-center p-3 rounded-lg" style={{ background: 'var(--surface-2)', border: '0.5px solid var(--border)' }}>
          <div className="text-2xl font-bold" style={{ color: 'var(--text)' }}>
            {estadisticas.severidadPromedio}
          </div>
          <div className="text-[11px] mt-1" style={{ color: 'var(--text-3)' }}>
            Severidad promedio
          </div>
        </div>
        <div className="text-center p-3 rounded-lg" style={{ background: 'var(--surface-2)', border: '0.5px solid var(--border)' }}>
          <div className="text-2xl font-bold" style={{ color: '#dc2626' }}>
            {Math.round((estadisticas.lesivos / estadisticas.total) * 100) || 0}%
          </div>
          <div className="text-[11px] mt-1" style={{ color: 'var(--text-3)' }}>
            Tasa de lesivos
          </div>
        </div>
        <div className="text-center p-3 rounded-lg" style={{ background: 'var(--surface-2)', border: '0.5px solid var(--border)' }}>
          <div className="text-2xl font-bold" style={{ color: '#16a34a' }}>
            {Math.round((estadisticas.neutros / estadisticas.total) * 100) || 0}%
          </div>
          <div className="text-[11px] mt-1" style={{ color: 'var(--text-3)' }}>
            Tasa de limpios
          </div>
        </div>
      </div>
    </div>
  )
}
