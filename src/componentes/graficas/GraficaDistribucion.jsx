// VERDIK · Grafica de distribucion (donut)
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import { CATEGORIAS } from '../../utilidades/constantes'

export default function GraficaDistribucion({ porCategoria }) {
  const datos = Object.entries(porCategoria || {})
    .filter(([_, v]) => v > 0)
    .map(([k, v]) => {
      const cat = CATEGORIAS[k.toUpperCase()] || CATEGORIAS.NEUTRO
      return { name: cat.nombre, value: v, color: cat.color, emoji: cat.emoji }
    })

  if (datos.length === 0) {
    return (
      <div className="text-center py-12 text-sm" style={{ color: 'var(--text-3)' }}>
        Sin datos para visualizar
      </div>
    )
  }

  return (
    <div className="w-full h-64">
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={datos}
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={85}
            paddingAngle={2}
            dataKey="value"
          >
            {datos.map((d, i) => (
              <Cell key={i} fill={d.color} stroke="var(--surface)" strokeWidth={2} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              background: 'var(--surface)',
              border: '0.5px solid var(--border-2)',
              borderRadius: '8px',
              fontSize: '12px',
              color: 'var(--text)'
            }}
            formatter={(value, name) => [`${value} casos`, name]}
          />
          <Legend
            verticalAlign="bottom"
            iconType="circle"
            wrapperStyle={{ fontSize: '11px', color: 'var(--text-2)' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
