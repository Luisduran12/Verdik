// VERDIK · Error Boundary (Versión Ultra-Compatible)
import { Component } from 'react'
import { AlertTriangle, RotateCcw } from 'lucide-react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
    this.reset = this.reset.bind(this)
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Verdik · error capturado:', error, info)
  }

  reset() {
    this.setState({ error: null })
  }

  render() {
    if (this.state.error) {
      const { fallback: Fallback, mensaje } = this.props
      if (Fallback) return <Fallback error={this.state.error} reset={this.reset} />

      return (
        <div className="p-8 text-center fade-in" role="alert">
          <AlertTriangle size={32} style={{ color: 'var(--danger-text)' }} className="mx-auto mb-3" />
          <h2 className="font-semibold mb-2" style={{ color: 'var(--text)' }}>
            {mensaje || 'Algo salió mal'}
          </h2>
          <p className="text-sm mb-4" style={{ color: 'var(--text-3)' }}>
            {this.state.error.message || 'Error desconocido'}
          </p>
          <button
            onClick={this.reset}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all hover:opacity-90"
            style={{ background: 'var(--accent)', color: '#fff' }}
          >
            <RotateCcw size={14} /> Reintentar recarga
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
