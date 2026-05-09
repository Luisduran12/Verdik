# Verdik · Forensic Intelligence

Análisis forense de contenido lesivo según el Código Penal Colombiano. Acepta texto, voz, imágenes y PDFs. Construido con React + Vite + Vercel Serverless Functions.

![Versión](https://img.shields.io/badge/versión-3.0-blue) ![Vercel](https://img.shields.io/badge/deploy-vercel-black) ![Free](https://img.shields.io/badge/costo-100%25%20gratis-green)

## ✨ Características

- **Multimodal**: analiza texto, voz (transcripción automática), imágenes y PDFs
- **Doble motor IA con responsabilidades reales**:
  - 🟠 **Groq · LLama 3.3 70B** → análisis textual primario rápido (~150ms)
  - 🔵 **Gemini 2.5 Flash** → validación cruzada + análisis multimodal de imágenes y PDFs
- **8 features forenses**: mapa de calor semántico, comparador de versiones, pena estimada, multi-actor, detector de sarcasmo, generador de denuncia, línea de tiempo, métricas
- **7 categorías legales**: injuria, calumnia, odio, amenaza, acoso, limítrofe, neutro
- **Marco legal colombiano**: Arts. 220, 221, 222, 347, 210A C.P. + Ley 1482/2011
- **Modo claro/oscuro** con persistencia
- **Reportes PDF** y exportación a Excel
- **Generador de denuncia formal** lista para Fiscalía
- **Sin costo**: todas las APIs tienen capa gratuita generosa

## 🚀 Inicio rápido

```bash
git clone <tu-repo>
cd verdik
npm install
cp .env.local.example .env.local   # configura tus API keys
npm run dev
```

Luego visita `http://localhost:3000`.

## 🔑 API keys (gratis sin tarjeta)

| Servicio | Para qué | URL |
|----------|----------|-----|
| Groq | Análisis textual + transcripción de voz | https://console.groq.com/keys |
| Gemini | Validación + análisis de imágenes/PDFs | https://aistudio.google.com/apikey |

Ver `INSTRUCCIONES.md` para guía completa paso a paso.

## 🏗️ Arquitectura

```
verdik/
├── api/                          # Vercel serverless functions
│   ├── _lib/
│   │   ├── config.js             # Modelos, URLs y límites centralizados
│   │   ├── prompts.js            # Prompts forenses profesionales
│   │   └── clasificadorLocal.js  # Motor de respaldo offline
│   ├── analizar.js               # Cascada: Gemini multimodal | Groq → Gemini valida
│   ├── transcribir.js            # Whisper Large v3 (Groq)
│   └── salud.js                  # Health check
│
├── src/
│   ├── componentes/
│   │   ├── ui/                   # Boton, Tarjeta, Pildora, Estadistica
│   │   ├── diseno/               # BarraSuperior, PiePagina
│   │   ├── analisis/             # CapturadorMultiformat, EjemplosChips
│   │   ├── forense/              # 8 features forenses + TarjetaResultado
│   │   ├── graficas/             # KPIs + gráficas Recharts
│   │   └── historial/            # TablaCasos
│   │
│   ├── paginas/
│   │   ├── PaginaAnalisis.jsx    # Pantalla principal
│   │   ├── PaginaMetricas.jsx    # Dashboard
│   │   └── PaginaArchivo.jsx     # Histórico
│   │
│   ├── servicios/                # api, almacenamiento, archivos, grabador, generadores
│   ├── hooks/                    # useAnalisis, useHistorial, useTema
│   └── utilidades/               # constantes, datosLegales, formateadores
```

## 🎯 Flujo de análisis

| Tipo de entrada | Motor primario | Motor secundario |
|-----------------|----------------|------------------|
| Texto plano | Groq · LLama 3.3 70B | Gemini 2.5 Flash (validación + reescritura) |
| Nota de voz | Groq Whisper Large v3 (transcripción) → Groq + Gemini (texto) | — |
| Imagen | Gemini 2.5 Flash (multimodal) | — |
| PDF | Gemini 2.5 Flash (multimodal) | — |
| Sin keys | Motor local (diccionarios) | — |

## 📦 Deploy

Compatible con Vercel out-of-the-box. Solo configura las variables de entorno `GROQ_API_KEY` y `GEMINI_API_KEY` en el dashboard de Vercel.

## 📜 Licencia

Uso educativo y profesional. No reemplaza asesoría legal.

---

⚖️ Hecho con cariño desde Cúcuta, Colombia
