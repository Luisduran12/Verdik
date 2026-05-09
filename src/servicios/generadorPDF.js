// VERDIK · Generador de PDF con soporte UTF-8
// RAZON del refactor: jsPDF por defecto usa Helvetica, que no soporta 'ñ' ni acentos.
// Se migra a Roboto (Regular/Bold) cargado dinamicamente para no inflar el bundle inicial.
import jsPDF from 'jspdf'
import 'jspdf-autotable'
import { CATEGORIAS } from '../utilidades/constantes'
import { ARTICULO_POR_CATEGORIA } from '../utilidades/datosLegales'
import { formatearFecha } from '../utilidades/formateadores'

/**
 * Carga las fuentes Roboto dinamicamente y las registra en el documento.
 */
async function configurarFuentes(doc) {
  try {
    const { ROBOTO_REGULAR, ROBOTO_BOLD } = await import('../recursos/fuentes')
    
    // Registrar fuente Regular
    doc.addFileToVFS('Roboto-Regular.ttf', ROBOTO_REGULAR)
    doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal')
    
    // Registrar fuente Bold
    doc.addFileToVFS('Roboto-Bold.ttf', ROBOTO_BOLD)
    doc.addFont('Roboto-Bold.ttf', 'Roboto', 'bold')
    
    doc.setFont('Roboto', 'normal')
    return true
  } catch (err) {
    console.error('Error cargando fuentes UTF-8, cayendo a helvetica:', err)
    doc.setFont('helvetica', 'normal')
    return false
  }
}

function hexARgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return [r, g, b]
}

function seccion(doc, titulo, y) {
  doc.setFontSize(10)
  doc.setFont('Roboto', 'bold')
  doc.setTextColor(30, 58, 138)
  doc.text(titulo, 20, y)
  doc.setLineWidth(0.3)
  doc.setDrawColor(30, 58, 138)
  doc.line(20, y + 1, 190, y + 1)
}

export async function generarReportePDF(caso) {
  const doc = new jsPDF()
  await configurarFuentes(doc) // Activa soporte UTF-8 (ñ, acentos)
  
  const cat = CATEGORIAS[caso.categoria.toUpperCase()] || CATEGORIAS.NEUTRO
  const articulo = ARTICULO_POR_CATEGORIA[caso.categoria]

  // Encabezado
  doc.setFillColor(30, 58, 138) // navy
  doc.rect(0, 0, 210, 32, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(20)
  doc.setFont('Roboto', 'bold')
  doc.text('Verdik', 20, 18)
  doc.setFontSize(9)
  doc.setFont('Roboto', 'normal')
  doc.text('FORENSIC INTELLIGENCE', 20, 24)
  doc.setFontSize(10)
  doc.text('REPORTE FORENSE DE ANALISIS', 190, 18, { align: 'right' })
  doc.setFontSize(8)
  doc.text(`ID: ${caso.id}`, 190, 24, { align: 'right' })

  let y = 46
  doc.setTextColor(31, 41, 55)

  // Metadata
  doc.setFontSize(9)
  doc.setFont('Roboto', 'bold')
  doc.text('FECHA:', 20, y)
  doc.setFont('Roboto', 'normal')
  doc.text(formatearFecha(caso.timestamp), 36, y)

  doc.setFont('Roboto', 'bold')
  doc.text('MOTOR:', 110, y)
  doc.setFont('Roboto', 'normal')
  doc.text((caso.motor || 'N/A').toUpperCase(), 128, y)

  if (caso.motor_validacion) {
    doc.setFont('Roboto', 'bold')
    doc.text('VALIDADO:', 160, y)
    doc.setFont('Roboto', 'normal')
    doc.text(caso.motor_validacion.toUpperCase(), 184, y)
  }

  // Veredicto
  y += 12
  doc.setFillColor(247, 245, 240)
  doc.rect(15, y - 5, 180, 32, 'F')
  doc.setFontSize(8)
  doc.setTextColor(94, 88, 82)
  doc.text('VEREDICTO', 20, y)

  doc.setFontSize(22)
  doc.setFont('Roboto', 'bold')
  doc.setTextColor(...hexARgb(cat.color))
  doc.text(cat.nombre.toUpperCase(), 20, y + 11)

  doc.setFontSize(10)
  doc.setTextColor(94, 88, 82)
  doc.setFont('Roboto', 'normal')
  doc.text(`Confianza: ${caso.confianza}%`, 20, y + 20)
  doc.text(`Severidad: ${caso.severidad}/5`, 60, y + 20)
  if (articulo) doc.text(`${articulo.numero}`, 100, y + 20)

  // Texto analizado
  y += 38
  seccion(doc, 'TEXTO ANALIZADO', y); y += 7
  doc.setFontSize(9)
  // Nota: jsPDF no soporta 'italic' nativo en fuentes custom sin archivo aparte.
  // Usamos normal pero con color suave para diferenciar.
  doc.setFont('Roboto', 'normal')
  doc.setTextColor(80, 80, 80)
  const tx = doc.splitTextToSize(`"${caso.texto || '[archivo adjunto]'}"`, 170)
  doc.text(tx, 20, y)
  y += tx.length * 4.5 + 6

  // Razonamiento legal
  if (caso.razonamiento_legal || caso.explicacion) {
    if (y > 240) { doc.addPage(); y = 20 }
    seccion(doc, 'RAZONAMIENTO LEGAL', y); y += 7
    doc.setFontSize(9)
    doc.setFont('Roboto', 'normal')
    doc.setTextColor(31, 41, 55)
    const rl = doc.splitTextToSize(caso.razonamiento_legal || caso.explicacion, 170)
    doc.text(rl, 20, y)
    y += rl.length * 4.5 + 6
  }

  // Fragmentos
  if (caso.fragmentos_problematicos?.length > 0) {
    if (y > 240) { doc.addPage(); y = 20 }
    seccion(doc, 'FRAGMENTOS IDENTIFICADOS', y); y += 7
    doc.setFontSize(9)
    doc.setFont('Roboto', 'normal')
    caso.fragmentos_problematicos.forEach((f, i) => {
      const ls = doc.splitTextToSize(`${i + 1}. "${f}"`, 170)
      if (y > 275) { doc.addPage(); y = 20 }
      doc.text(ls, 20, y)
      y += ls.length * 4.5 + 1
    })
    y += 4
  }

  // Pena
  if (caso.pena_estimada?.aplica) {
    if (y > 240) { doc.addPage(); y = 20 }
    seccion(doc, 'PENA ESTIMADA', y); y += 7
    doc.setFontSize(9)
    doc.setFont('Roboto', 'normal')
    doc.text(`Prisión: ${caso.pena_estimada.prision_meses_min}-${caso.pena_estimada.prision_meses_max} meses`, 20, y)
    y += 5
    doc.text(`Multa: ${caso.pena_estimada.multa_smlmv_min}-${caso.pena_estimada.multa_smlmv_max} SMLMV`, 20, y)
    y += 8
  }

  // Marco legal
  if (articulo) {
    if (y > 240) { doc.addPage(); y = 20 }
    seccion(doc, 'MARCO LEGAL', y); y += 7
    doc.setFontSize(10)
    doc.setFont('Roboto', 'bold')
    doc.text(`${articulo.numero} - ${articulo.titulo}`, 20, y); y += 5
    doc.setFontSize(9)
    doc.setFont('Roboto', 'normal')
    const tl = doc.splitTextToSize(articulo.texto, 170)
    doc.text(tl, 20, y); y += tl.length * 4.5
  }

  // Pie
  const total = doc.internal.getNumberOfPages()
  for (let i = 1; i <= total; i++) {
    doc.setPage(i)
    doc.setFontSize(7)
    doc.setTextColor(150, 150, 150)
    doc.text(
      `Verdik Forensic Intelligence · ${formatearFecha(new Date().toISOString())} · Pag. ${i}/${total}`,
      105, 290, { align: 'center' }
    )
  }

  doc.save(`Verdik_Reporte_${caso.id}.pdf`)
}

export async function generarDenunciaPDF(caso, datos = {}) {
  const doc = new jsPDF()
  await configurarFuentes(doc)
  
  const cat = CATEGORIAS[caso.categoria.toUpperCase()] || CATEGORIAS.NEUTRO
  const articulo = ARTICULO_POR_CATEGORIA[caso.categoria]

  doc.setFontSize(14)
  doc.setFont('Roboto', 'bold')
  doc.text('DENUNCIA PENAL', 105, 20, { align: 'center' })
  doc.setFontSize(10)
  doc.setFont('Roboto', 'normal')
  doc.text('Documento generado con apoyo del sistema Verdik', 105, 27, { align: 'center' })
  doc.setLineWidth(0.5)
  doc.line(20, 32, 190, 32)

  let y = 42
  doc.setFontSize(10)
  doc.setFont('Roboto', 'bold')
  doc.text('SEÑOR FISCAL DE LA UNIDAD DE REACCIÓN INMEDIATA (URI)', 20, y)
  y += 8
  doc.setFont('Roboto', 'normal')
  doc.text(`Ciudad: ${datos.ciudad || '_______________'}`, 20, y); y += 5
  doc.text(`Fecha: ${formatearFecha(new Date().toISOString())}`, 20, y); y += 10

  doc.setFont('Roboto', 'bold')
  doc.text('I. IDENTIFICACIÓN DEL DENUNCIANTE', 20, y); y += 7
  doc.setFont('Roboto', 'normal')
  doc.text(`Nombre: ${datos.nombre || '_______________'}`, 20, y); y += 5
  doc.text(`Identificación: ${datos.identificación || '_______________'}`, 20, y); y += 10

  doc.setFont('Roboto', 'bold')
  doc.text('II. HECHOS', 20, y); y += 7
  doc.setFont('Roboto', 'normal')
  const hechos = `Por medio del presente escrito, presento formal denuncia penal por el contenido descrito, analizado mediante el sistema Verdik con identificador ${caso.id}, dando como resultado la categoría de ${cat.nombre.toUpperCase()} con confianza del ${caso.confianza}% y severidad ${caso.severidad}/5.`
  const hl = doc.splitTextToSize(hechos, 170)
  doc.text(hl, 20, y); y += hl.length * 5 + 5

  doc.setFont('Roboto', 'bold')
  doc.text('Texto objeto de la denuncia:', 20, y); y += 6
  doc.setFont('Roboto', 'normal')
  doc.setTextColor(60, 60, 60)
  const tx = doc.splitTextToSize(`"${caso.texto || '[archivo adjunto]'}"`, 170)
  doc.text(tx, 20, y); y += tx.length * 5 + 8
  doc.setTextColor(0, 0, 0)

  if (caso.razonamiento_legal) {
    if (y > 240) { doc.addPage(); y = 20 }
    doc.setFont('Roboto', 'bold')
    doc.text('Razonamiento legal:', 20, y); y += 6
    doc.setFont('Roboto', 'normal')
    const rz = doc.splitTextToSize(caso.razonamiento_legal, 170)
    doc.text(rz, 20, y); y += rz.length * 5 + 8
  }

  if (articulo) {
    if (y > 240) { doc.addPage(); y = 20 }
    doc.setFont('Roboto', 'bold')
    doc.text('III. TIPIFICACIÓN LEGAL', 20, y); y += 7
    doc.setFont('Roboto', 'normal')
    doc.text(`Los hechos se enmarcan en ${articulo.numero}:`, 20, y); y += 5
    const al = doc.splitTextToSize(articulo.texto, 170)
    doc.text(al, 20, y); y += al.length * 5 + 8
  }

  if (y > 220) { doc.addPage(); y = 20 }
  doc.setFont('Roboto', 'bold')
  doc.text('IV. SOLICITUD', 20, y); y += 7
  doc.setFont('Roboto', 'normal')
  const sol = 'Solicito respetuosamente al Señor Fiscal: 1) Adelantar las investigaciones correspondientes, 2) Practicar las pruebas pertinentes, 3) Adoptar las medidas legales del caso para sancionar la conducta denunciada.'
  const sl = doc.splitTextToSize(sol, 170)
  doc.text(sl, 20, y); y += sl.length * 5 + 15

  doc.text('Atentamente,', 20, y); y += 25
  doc.line(20, y, 90, y); y += 5
  doc.text(datos.nombre || 'Firma del denunciante', 20, y)

  doc.setFontSize(7)
  doc.setTextColor(150, 150, 150)
  doc.text('Documento generado con apoyo del sistema Verdik. No reemplaza asesoría legal profesional.', 105, 285, { align: 'center' })

  doc.save(`Verdik_Denuncia_${caso.id}.pdf`)
}
