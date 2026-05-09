// =============================================================================
// VERDIK · Persistencia Ultra-Compatible (LocalStorage)
// =============================================================================
import { STORAGE_KEYS } from '../utilidades/constantes'

// === Casos ===

export async function obtenerHistorial() {
  try {
    const datos = localStorage.getItem(STORAGE_KEYS.HISTORIAL)
    if (!datos) return []
    const casos = JSON.parse(datos)
    return Array.isArray(casos) ? casos.reverse() : []
  } catch (e) {
    console.error('Error obtener historial:', e)
    return []
  }
}

export async function guardarCaso(caso) {
  try {
    const datos = localStorage.getItem(STORAGE_KEYS.HISTORIAL)
    const casos = datos ? JSON.parse(datos) : []
    
    // Limpia el archivoBase64 antes de persistir para no saturar LocalStorage
    const { archivoBase64, ...limpio } = caso
    casos.push(limpio)
    
    // Mantener solo los últimos 100 para no exceder cuota de LocalStorage
    const finales = casos.slice(-100)
    localStorage.setItem(STORAGE_KEYS.HISTORIAL, JSON.stringify(finales))

    try {
      new BroadcastChannel('verdik-historial').postMessage('cambio')
    } catch {}

    return true
  } catch (e) {
    console.error('Error guardar caso:', e)
    return false
  }
}

export async function eliminarCaso(id) {
  try {
    const datos = localStorage.getItem(STORAGE_KEYS.HISTORIAL)
    if (!datos) return true
    const casos = JSON.parse(datos)
    const filtrados = casos.filter(c => c.id !== id)
    localStorage.setItem(STORAGE_KEYS.HISTORIAL, JSON.stringify(filtrados))

    try {
      new BroadcastChannel('verdik-historial').postMessage('cambio')
    } catch {}

    return true
  } catch (e) { return false }
}

export async function limpiarHistorial() {
  try {
    localStorage.removeItem(STORAGE_KEYS.HISTORIAL)
    try {
      new BroadcastChannel('verdik-historial').postMessage('cambio')
    } catch {}
    return true
  } catch (e) { return false }
}

// === Config (tema, preferencias) ===

export function guardarTema(tema) {
  try { localStorage.setItem(STORAGE_KEYS.TEMA, tema) } catch {}
}

export function obtenerTema() {
  try { return localStorage.getItem(STORAGE_KEYS.TEMA) || 'claro' }
  catch { return 'claro' }
}

// === Migracion (No necesaria en esta version simple) ===
export async function migrarDesdeLocalStorage() {
  return { migrados: 0 }
}
