// VERDIK · Formateadores

export function formatearFecha(fechaISO) {
  if (!fechaISO) return ''
  const fecha = new Date(fechaISO)
  return fecha.toLocaleDateString('es-CO', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

export function formatearFechaCorta(fechaISO) {
  if (!fechaISO) return ''
  return new Date(fechaISO).toLocaleDateString('es-CO', {
    day: '2-digit', month: '2-digit', year: 'numeric'
  })
}

export function formatearHora(fechaISO) {
  if (!fechaISO) return ''
  return new Date(fechaISO).toLocaleTimeString('es-CO', {
    hour: '2-digit', minute: '2-digit'
  })
}

export function tiempoRelativo(fechaISO) {
  if (!fechaISO) return ''
  const ahora = new Date()
  const fecha = new Date(fechaISO)
  const diff = (ahora - fecha) / 1000
  if (diff < 60) return 'hace un momento'
  if (diff < 3600) return `hace ${Math.floor(diff / 60)} min`
  if (diff < 86400) return `hace ${Math.floor(diff / 3600)} h`
  if (diff < 604800) return `hace ${Math.floor(diff / 86400)} d`
  return formatearFechaCorta(fechaISO)
}

export function truncar(texto, max = 100) {
  if (!texto) return ''
  if (texto.length <= max) return texto
  return texto.slice(0, max).trim() + '…'
}

export function formatearNumero(n) {
  return new Intl.NumberFormat('es-CO').format(n)
}

export function generarId() {
  const r = () => Math.random().toString(36).substring(2, 6).toUpperCase()
  return `VRD-${r()}-${r()}`
}

export function formatearTiempo(ms) {
  if (!ms) return '0ms'
  if (ms < 1000) return `${ms}ms`
  return `${(ms / 1000).toFixed(2)}s`
}

export function formatearTamano(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
