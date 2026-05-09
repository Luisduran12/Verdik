// VERDIK · Hook de historial
// RAZON del refactor: almacenamiento migro a IndexedDB (async), asi que
// todas las operaciones de lectura/escritura ahora son await.
// Se agrega BroadcastChannel para sincronizar entre pestanas.
import { useState, useEffect, useCallback } from 'react'
import {
  obtenerHistorial,
  eliminarCaso as elim,
  limpiarHistorial as limp,
  migrarDesdeLocalStorage
} from '../servicios/almacenamiento'

export function useHistorial() {
  const [casos, setCasos] = useState([])
  const [cargando, setCargando] = useState(true)

  const recargar = useCallback(async () => {
    const datos = await obtenerHistorial()
    setCasos(datos)
    setCargando(false)
  }, [])

  useEffect(() => {
    // Migra una vez si hay datos legacy en localStorage
    migrarDesdeLocalStorage().then(() => recargar())

    // Sincroniza entre pestanas via BroadcastChannel
    let canal
    try {
      canal = new BroadcastChannel('verdik-historial')
      canal.onmessage = () => recargar()
    } catch {}

    return () => {
      try { canal?.close() } catch {}
    }
  }, [recargar])

  const eliminarCaso = useCallback(async (id) => {
    await elim(id)
    recargar()
  }, [recargar])

  const limpiarTodo = useCallback(async () => {
    await limp()
    setCasos([])
  }, [])

  const lesivos = ['injuria', 'calumnia', 'odio', 'amenaza', 'acoso']
  const estadisticas = {
    total: casos.length,
    porCategoria: casos.reduce((a, c) => { a[c.categoria] = (a[c.categoria] || 0) + 1; return a }, {}),
    lesivos: casos.filter(c => lesivos.includes(c.categoria)).length,
    revision: casos.filter(c => c.categoria === 'limitrofe').length,
    neutros: casos.filter(c => c.categoria === 'neutro').length,
    confianzaPromedio: casos.length ? Math.round(casos.reduce((s, c) => s + (c.confianza || 0), 0) / casos.length) : 0,
    severidadPromedio: casos.length ? (casos.reduce((s, c) => s + (c.severidad || 0), 0) / casos.length).toFixed(1) : 0
  }

  return { casos, estadisticas, cargando, recargar, eliminarCaso, limpiarTodo }
}
