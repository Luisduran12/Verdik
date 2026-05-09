// VERDIK · Grafica de severidad (barras)
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from 'recharts'
import { CATEGORIAS } from '../../utilidades/constantes'

export default function GraficaSeveridad({ casos }) {
  const acum = {}
  casos.forEach(c => {
    if (!acum[c.categoria]) acum[c.categoria] = { sev: 0, count: 0 }
    acum[c.categoria].sev += c.severidad || 0
    acum[c.categoria].count += 1
  })

  const datos = Object.entries(acum)
    .map(([k, v]) => {
      const cat = CATEGORIAS[k.toUpperCase()] || CATEGORIAS.NEUTRO
      return {
        categoria: cat.nombreCorto,
        severidad: parseFloat((v.sev / v.count).toFixed(1)),
        color: cat.color
      }
    })
    .sort((a, b) => b.severidad - a.severidad)

  if (datos.length === 0) {
    return (
      <div className="text-center py-12 text-sm" style={{ color: 'var(--text-3)' }}>
        Sin datos
      </div>
    )
  }

  return (
    <div className="w-full h-64">
      <ResponsiveContainer>
        <BarChart data={datos}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="categoria" tick={{ fontSize: 11, fill: 'var(--text-2)' }} />
          <YAxis tick={{ fontSize: 11, fill: 'var(--text-2)' }} domain={[0, 5]} />
          <Tooltip
            contentStyle={{
              background: 'var(--surface)',
              border: '0.5px solid var(--border-2)',
              borderRadius: '8px',
              fontSize: '12px'
            }}
            formatter={(v) => [v, 'Severidad promedio']}
          />
          <Bar dataKey="severidad" radius={[4, 4, 0, 0]}>
            {datos.map((d, i) => (
              <rect key={i} fill={d.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
