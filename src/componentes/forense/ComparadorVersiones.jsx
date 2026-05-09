// VERDIK · Feature 2: Comparador
import { ArrowRight } from 'lucide-react'

export default function ComparadorVersiones({ original, reescrito }) {
  if (!reescrito || reescrito.toLowerCase().includes('no disponible')) return null

  return (
    <div className="space-y-3">
      <div className="text-xs font-medium" style={{ color: 'var(--text-2)' }}>
        ✏️ Reformulación legal sugerida
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-2 items-stretch">
        <div
          className="rounded-lg p-3"
          style={{
            background: 'var(--danger-bg)',
            border: '0.5px solid var(--danger-border)'
          }}
        >
          <div className="text-[10px] uppercase tracking-wider mb-1.5" style={{ color: 'var(--danger-text)' }}>
            ❌ Original
          </div>
          <p className="text-sm italic" style={{ color: 'var(--text)' }}>"{original}"</p>
        </div>

        <div className="hidden md:flex items-center justify-center px-2">
          <ArrowRight size={20} style={{ color: 'var(--accent)' }} />
        </div>

        <div
          className="rounded-lg p-3"
          style={{
            background: 'var(--success-bg)',
            border: '0.5px solid var(--success-text)'
          }}
        >
          <div className="text-[10px] uppercase tracking-wider mb-1.5" style={{ color: 'var(--success-text)' }}>
            ✓ Reescrito
          </div>
          <p className="text-sm italic" style={{ color: 'var(--text)' }}>"{reescrito}"</p>
        </div>
      </div>
    </div>
  )
}
