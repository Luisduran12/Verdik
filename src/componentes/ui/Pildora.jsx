// VERDIK · Badge categoria
import { CATEGORIAS } from '../../utilidades/constantes'

export default function Pildora({ categoria, tamano = 'medio' }) {
  const cat = CATEGORIAS[categoria.toUpperCase()] || CATEGORIAS.NEUTRO
  const tamanos = {
    pequeno: 'px-2 py-0.5 text-[11px]',
    medio: 'px-2.5 py-1 text-xs',
    grande: 'px-3 py-1.5 text-sm'
  }

  return (
    <span
      className={`${tamanos[tamano]} rounded-full font-medium inline-flex items-center gap-1.5`}
      style={{
        backgroundColor: cat.colorClaro,
        color: cat.colorTexto
      }}
    >
      <span>{cat.emoji}</span>
      {cat.nombre}
    </span>
  )
}
