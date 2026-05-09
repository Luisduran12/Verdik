// VERDIK · Grabador de audio usando MediaRecorder API

export class GrabadorAudio {
  constructor() {
    this.mediaRecorder = null
    this.chunks = []
    this.stream = null
  }

  async iniciar() {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Tu navegador no soporta grabacion de audio')
    }

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 16000
        }
      })

      // Detectar mejor formato soportado
      // Safari iOS solo acepta audio/mp4, por eso va primero
      const tipos = [
        'audio/mp4',                    // Safari iOS, Safari macOS
        'audio/webm;codecs=opus',       // Chrome, Firefox (mejor calidad)
        'audio/webm',                   // Chrome, Firefox (fallback)
        'audio/ogg'                     // Firefox antiguo
      ]
      const tipoSoportado = tipos.find(t => MediaRecorder.isTypeSupported(t))
      if (!tipoSoportado) {
        throw new Error('Tu navegador no soporta ningún formato de audio compatible. Usa Chrome, Safari o Firefox actualizado.')
      }

      this.mediaRecorder = new MediaRecorder(this.stream, { mimeType: tipoSoportado })
      this.chunks = []

      this.mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) this.chunks.push(e.data)
      }

      this.mediaRecorder.start(250)
      return true
    } catch (err) {
      throw new Error(
        err.name === 'NotAllowedError'
          ? 'Permiso de microfono denegado. Habilitalo en la configuracion del navegador.'
          : 'No se pudo acceder al microfono: ' + err.message
      )
    }
  }

  detener() {
    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder) {
        return reject(new Error('Grabador no iniciado'))
      }

      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.chunks, { type: this.mediaRecorder.mimeType })
        this.limpiar()
        resolve(blob)
      }
      this.mediaRecorder.onerror = (err) => {
        this.limpiar()
        reject(err)
      }

      if (this.mediaRecorder.state !== 'inactive') {
        this.mediaRecorder.stop()
      } else {
        const blob = new Blob(this.chunks, { type: this.mediaRecorder.mimeType })
        this.limpiar()
        resolve(blob)
      }
    })
  }

  cancelar() {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop()
    }
    this.limpiar()
  }

  limpiar() {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop())
      this.stream = null
    }
    this.chunks = []
  }

  estaGrabando() {
    return this.mediaRecorder?.state === 'recording'
  }
}

export function blobABase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}
