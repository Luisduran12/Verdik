// VERDIK · Feature 3: Pena estimada
import { Scale, Coins } from 'lucide-react'
import { smlmvAPesos } from '../../utilidades/datosLegales'

export default function PenaEstimada({ pena, articulo }) {
  if (!pena?.aplica) {
    return (
      <div
        className="rounded-lg p-4 text-center"
        style={{ background: 'var(--success-bg)', border: '0.5px solid var(--success-text)' }}
      >
        <div className="text-sm font-medium" style={{ color: 'var(--success-text)' }}>
          ✓ Sin pena aplicable
        </div>
        <div className="text-xs mt-1" style={{ color: 'var(--text-3)' }}>
          El contenido no encuadra en tipo penal
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-xs font-medium" style={{ color: 'var(--text-2)' }}>
          ⚖️ Pena estimada
        </div>
        {articulo && (
          <span
            className="text-[11px] px-2 py-0.5 rounded-full"
            style={{
              background: 'var(--accent-soft)',
              color: 'var(--accent)'
            }}
          >
            {articulo}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div
          className="rounded-lg p-3"
          style={{ background: 'var(--surface-2)', border: '0.5px solid var(--border)' }}
        >
          <div className="flex items-center gap-1.5 mb-1.5">
            <Scale size={12} style={{ color: 'var(--accent)' }} />
            <span className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
              Prisión
            </span>
          </div>
          <div className="text-xl font-semibold" style={{ color: 'var(--text)' }}>
            {pena.prision_meses_min}-{pena.prision_meses_max}
          </div>
          <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-3)' }}>meses</div>
        </div>

        <div
          className="rounded-lg p-3"
          style={{ background: 'var(--surface-2)', border: '0.5px solid var(--border)' }}
        >
          <div className="flex items-center gap-1.5 mb-1.5">
            <Coins size={12} style={{ color: 'var(--accent)' }} />
            <span className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
              Multa
            </span>
          </div>
          <div className="text-xl font-semibold" style={{ color: 'var(--text)' }}>
            {pena.multa_smlmv_min}-{pena.multa_smlmv_max}
          </div>
          <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-3)' }}>SMLMV</div>
        </div>
      </div>

      {pena.multa_smlmv_min && (
        <div className="text-[11px] italic" style={{ color: 'var(--text-3)' }}>
          ≈ {smlmvAPesos(pena.multa_smlmv_min)} a {smlmvAPesos(pena.multa_smlmv_max)} pesos
        </div>
      )}

      {pena.agravantes?.length > 0 && (
        <div
          className="rounded-lg p-2.5 text-[11px]"
          style={{
            background: 'var(--warning-bg)',
            border: '0.5px solid var(--warning-border)',
            color: 'var(--warning-text)'
          }}
        >
          <strong>Agravantes detectados:</strong>
          <ul className="mt-1 space-y-0.5">
            {pena.agravantes.map((a, i) => <li key={i}>· {a}</li>)}
          </ul>
        </div>
      )}

      <p className="text-[10px] italic leading-relaxed" style={{ color: 'var(--text-3)' }}>
        Rango estimado según el tipo penal. La pena final es determinada por un juez considerando agravantes y atenuantes específicos del caso.
      </p>
    </div>
  )
}
