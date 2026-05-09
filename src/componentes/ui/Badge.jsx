// VERDIK - Badge categoria
import { CATEGORIAS } from '../../utilidades/constantes'

export default function Badge({ categoria, tamano = 'medio', conPunto = true }) {
  const cat = CATEGORIAS[categoria.toUpperCase()] || CATEGORIAS.NEUTRO
  const tamanos = {
    pequeno: 'px-2 py-0.5 text-[10px]',
    medio: 'px-2.5 py-1 text-xs',
    grande: 'px-3 py-1.5 text-sm'
  }

  return (
    <span
      className={`${tamanos[tamano]} rounded-md font-mono font-medium inline-flex items-center gap-1.5 tracking-wider uppercase`}
      style={{
        backgroundColor: cat.colorFondo,
        color: cat.color,
        border: `1px solid ${cat.colorBorde}`
      }}
    >
      {conPunto && (
        <span
          className="w-1.5 h-1.5 rounded-full pulso-neon"
          style={{ backgroundColor: cat.color }}
        />
      )}
      {cat.nombre}
    </span>
  )
}
