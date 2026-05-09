// VERDIK · Hook de tema (claro/oscuro)
// RAZON del refactor: el state se inicializaba como 'claro' y se corregía en
// useEffect, causando un flash blanco en usuarios con tema oscuro guardado.
// Ahora useState lee de localStorage de forma síncrona en la primera renderización.
import { useState, useEffect, useCallback } from 'react'
import { guardarTema, obtenerTema } from '../servicios/almacenamiento'

export function useTema() {
  // Lectura síncrona desde localStorage para evitar flash de tema incorrecto
  const [tema, setTema] = useState(() => obtenerTema())

  useEffect(() => {
    // Sincroniza clase CSS y meta theme-color con el estado
    if (tema === 'oscuro') {
      document.documentElement.classList.add('dark')
      document.querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', '#1a1a1a')
    } else {
      document.documentElement.classList.remove('dark')
      document.querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', '#fbfaf7')
    }
  }, [tema])

  const cambiarTema = useCallback(() => {
    setTema(prev => {
      const nuevo = prev === 'claro' ? 'oscuro' : 'claro'
      guardarTema(nuevo)
      return nuevo
    })
  }, [])

  return { tema, cambiarTema }
}
