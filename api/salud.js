// VERDIK · Health check
export default async function handler(req, res) {
  return res.status(200).json({
    timestamp: new Date().toISOString(),
    motores: {
      groq: !!process.env.GROQ_API_KEY,
      gemini: !!process.env.GEMINI_API_KEY,
      local: true
    },
    capacidades: {
      texto: true,
      imagen: !!process.env.GEMINI_API_KEY,
      pdf: !!process.env.GEMINI_API_KEY,
      audio: !!process.env.GROQ_API_KEY
    },
    version: '3.0.0',
    sistema: 'VERDIK Forensic Intelligence'
  })
}
