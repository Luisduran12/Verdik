// VERDIK · App principal
import { Routes, Route } from 'react-router-dom'
import BarraSuperior from './componentes/diseno/BarraSuperior'
import PiePagina from './componentes/diseno/PiePagina'
import PaginaAnalisis from './paginas/PaginaAnalisis'
import PaginaMetricas from './paginas/PaginaMetricas'
import PaginaArchivo from './paginas/PaginaArchivo'

export default function App() {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg)' }}>
      <BarraSuperior />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<PaginaAnalisis />} />
          <Route path="/metricas" element={<PaginaMetricas />} />
          <Route path="/archivo" element={<PaginaArchivo />} />
        </Routes>
      </main>
      <PiePagina />
    </div>
  )
}
