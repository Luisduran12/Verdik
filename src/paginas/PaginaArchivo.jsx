// VERDIK · Pagina Archivo
import { Download, Trash2 } from 'lucide-react'
import TablaCasos from '../componentes/historial/TablaCasos'
import Boton from '../componentes/ui/Boton'
import Tarjeta from '../componentes/ui/Tarjeta'
import { useHistorial } from '../hooks/useHistorial'
import { generarExcel } from '../servicios/generadorExcel'

export default function PaginaArchivo() {
  const { casos, cargando, eliminarCaso, limpiarTodo } = useHistorial()

  const handleExportar = () => {
    try {
      generarExcel(casos)
    } catch (e) {
      alert(e.message)
    }
  }

  const handlePurgar = () => {
    if (confirm(`¿Eliminar TODOS los ${casos.length} casos? Esta accion no se puede deshacer.`)) {
      limpiarTodo()
    }
  }

  if (cargando) {
    return (
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-10 text-center">
        <div className="text-sm" style={{ color: 'var(--text-3)' }}>Cargando archivo...</div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-10 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <div className="text-[11px] uppercase tracking-wider mb-2" style={{ color: 'var(--text-3)' }}>
            Archivo forense
          </div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>
            Casos analizados
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-2)' }}>
            {casos.length} caso{casos.length === 1 ? '' : 's'} en el archivo
          </p>
        </div>

        {casos.length > 0 && (
          <div className="flex gap-2">
            <Boton tipo="secundario" icono={Download} onClick={handleExportar}>
              Excel
            </Boton>
            <Boton tipo="peligro" icono={Trash2} onClick={handlePurgar}>
              Limpiar todo
            </Boton>
          </div>
        )}
      </div>

      <Tarjeta>
        <TablaCasos casos={casos} onEliminar={eliminarCaso} />
      </Tarjeta>
    </div>
  )
}
