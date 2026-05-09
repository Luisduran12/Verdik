// VERDIK · Exportador Excel
import * as XLSX from 'xlsx'
import { CATEGORIAS } from '../utilidades/constantes'
import { formatearFecha } from '../utilidades/formateadores'

export function generarExcel(casos) {
  if (!casos || casos.length === 0) throw new Error('No hay casos para exportar')

  const filas = casos.map(c => {
    const cat = CATEGORIAS[c.categoria.toUpperCase()] || CATEGORIAS.NEUTRO
    return {
      'ID': c.id,
      'Fecha': formatearFecha(c.timestamp),
      'Texto': c.texto || '[archivo]',
      'Categoria': cat.nombre,
      'Confianza (%)': c.confianza,
      'Severidad': `${c.severidad}/5`,
      'Articulo': c.articulo_aplicable || 'N/A',
      'Pena prision (meses)': c.pena_estimada?.aplica
        ? `${c.pena_estimada.prision_meses_min}-${c.pena_estimada.prision_meses_max}` : 'N/A',
      'Multa (SMLMV)': c.pena_estimada?.aplica
        ? `${c.pena_estimada.multa_smlmv_min}-${c.pena_estimada.multa_smlmv_max}` : 'N/A',
      'Receptor': c.actores?.receptor || 'N/A',
      'Sarcasmo': c.sarcasmo?.detectado ? 'Si' : 'No',
      'Motor': c.motor || 'N/A',
      'Validacion': c.motor_validacion || 'N/A',
      'Tiempo (ms)': c.tiempo_ms || 'N/A',
      'Fragmentos': (c.fragmentos_problematicos || []).join(' | '),
      'Razonamiento legal': c.razonamiento_legal || c.explicacion || '',
      'Recomendacion': c.recomendacion || ''
    }
  })

  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.json_to_sheet(filas)
  ws['!cols'] = [
    { wch: 22 }, { wch: 18 }, { wch: 50 }, { wch: 18 },
    { wch: 12 }, { wch: 10 }, { wch: 16 }, { wch: 18 },
    { wch: 16 }, { wch: 22 }, { wch: 10 }, { wch: 12 },
    { wch: 12 }, { wch: 12 }, { wch: 40 }, { wch: 50 }, { wch: 30 }
  ]
  XLSX.utils.book_append_sheet(wb, ws, 'Verdik')
  XLSX.writeFile(wb, `Verdik_Historial_${new Date().toISOString().split('T')[0]}.xlsx`)
}
