// VERDIK · Barra superior con tabs y toggle de tema
import { NavLink } from 'react-router-dom'
import { Sun, Moon } from 'lucide-react'
import { useTema } from '../../hooks/useTema'
import { MARCA } from '../../utilidades/constantes'

const RUTAS = [
  { ruta: '/', etiqueta: 'Análisis', emoji: '⚖️' },
  { ruta: '/metricas', etiqueta: 'Métricas', emoji: '📊' },
  { ruta: '/archivo', etiqueta: 'Archivo', emoji: '🗂' }
]

export default function BarraSuperior() {
  const { tema, cambiarTema } = useTema()

  return (
    <header
      className="sticky top-0 z-40 backdrop-blur-md"
      style={{
        background: 'rgba(255, 255, 255, 0.85)',
        borderBottom: '0.5px solid var(--border)'
      }}
    >
      <style>{`html.dark header { background: rgba(15, 20, 25, 0.85) !important; }`}</style>

      <div className="max-w-6xl mx-auto px-6 py-3.5 flex items-center justify-between gap-4">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center font-semibold text-sm"
            style={{ background: 'var(--accent)', color: '#fff' }}
          >
            V
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-base font-semibold" style={{ color: 'var(--text)' }}>
              {MARCA.nombre}
            </span>
            <span className="text-[11px] hidden md:inline" style={{ color: 'var(--text-3)' }}>
              forensic intelligence
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Tabs */}
          <nav
            className="hidden md:flex items-center gap-0.5 p-1 rounded-lg"
            role="tablist"
            aria-label="Navegación principal"
            style={{
              background: 'var(--surface-2)',
              border: '0.5px solid var(--border)'
            }}
          >
            {RUTAS.map(({ ruta, etiqueta, emoji }) => (
              <NavLink
                key={ruta}
                to={ruta}
                end={ruta === '/'}
                role="tab"
                aria-selected={undefined}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
                    isActive ? 'shadow-sm' : ''
                  }`
                }
                style={({ isActive }) => ({
                  background: isActive ? 'var(--surface)' : 'transparent',
                  color: isActive ? 'var(--accent)' : 'var(--text-2)'
                })}
              >
                <span>{emoji}</span>
                {etiqueta}
              </NavLink>
            ))}
          </nav>

          {/* Toggle tema */}
          <button
            onClick={cambiarTema}
            className="w-11 h-6 rounded-full relative transition-all"
            style={{
              background: 'var(--surface-2)',
              border: '0.5px solid var(--border)'
            }}
            aria-label={`Cambiar a tema ${tema === 'oscuro' ? 'claro' : 'oscuro'}`}
            aria-pressed={tema === 'oscuro'}
            title={`Tema actual: ${tema}`}
          >
            <span
              className="absolute top-0.5 w-4 h-4 rounded-full flex items-center justify-center text-[9px] transition-all"
              style={{
                left: tema === 'oscuro' ? '22px' : '2px',
                background: tema === 'oscuro' ? 'var(--accent)' : 'var(--surface)',
                border: '0.5px solid var(--border-2)',
                color: tema === 'oscuro' ? '#fff' : 'var(--text)'
              }}
            >
              {tema === 'oscuro' ? <Moon size={10} /> : <Sun size={10} />}
            </span>
          </button>
        </div>
      </div>

      {/* Tabs móvil */}
      <nav
        className="md:hidden flex items-center gap-0.5 px-4 pb-3 overflow-x-auto"
      >
        <div
          className="flex gap-0.5 p-1 rounded-lg w-full"
          style={{
            background: 'var(--surface-2)',
            border: '0.5px solid var(--border)'
          }}
        >
          {RUTAS.map(({ ruta, etiqueta, emoji }) => (
            <NavLink
              key={ruta}
              to={ruta}
              end={ruta === '/'}
              className="flex-1 px-3 py-1.5 rounded-md text-xs font-medium text-center transition-all"
              style={({ isActive }) => ({
                background: isActive ? 'var(--surface)' : 'transparent',
                color: isActive ? 'var(--accent)' : 'var(--text-2)'
              })}
            >
              {emoji} {etiqueta}
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  )
}
