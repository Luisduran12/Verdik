// VERDIK · Pie de pagina
import { MARCA } from '../../utilidades/constantes'

export default function PiePagina() {
  return (
    <footer
      className="mt-16 py-6"
      style={{ borderTop: '0.5px solid var(--border)' }}
    >
      <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs" style={{ color: 'var(--text-3)' }}>
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--success-text)' }}></span>
          <span>{MARCA.nombre} · {MARCA.tagline}</span>
        </div>
        <div className="flex items-center gap-3">
          <span>Código Penal Colombiano</span>
          <span>·</span>
          <span>Ley 1482/2011</span>
        </div>
      </div>
    </footer>
  )
}
