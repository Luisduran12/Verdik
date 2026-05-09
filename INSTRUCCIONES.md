# 🚀 Instrucciones de instalación · Verdik

Sigue estos pasos en orden. Tiempo estimado: **15 minutos**.

---

## ✅ Lo que necesitas

- Node.js 18 o superior ([descargar](https://nodejs.org))
- Una cuenta de Google (para Gemini)
- Un correo electrónico (para Groq)
- Una cuenta de GitHub + Vercel (opcional, para deploy gratis)

**Costo total:** $0. Todo es 100% gratis sin tarjeta de crédito.

---

## 1️⃣ Obtener API keys

### 🟠 Groq (motor principal de texto + transcripción de voz)

1. Ve a 👉 https://console.groq.com/keys
2. Crea una cuenta con tu correo (sin tarjeta, sin nada)
3. Click en **Create API Key**
4. Ponle nombre (ej: `verdik`) y créala
5. **Copia la key** (empieza con `gsk_...`) y guárdala temporalmente

> Capa gratuita: 14,400 requests/día. Más que suficiente.

### 🔵 Gemini (motor multimodal para imágenes y PDFs)

1. Ve a 👉 https://aistudio.google.com/apikey
2. Login con tu cuenta de Google
3. Click en **Create API Key**
4. Selecciona o crea un proyecto
5. **Copia la key** (empieza con `AIza...`) y guárdala

> Capa gratuita: 1,500 requests/día con `gemini-2.5-flash`.

---

## 2️⃣ Instalación local

```bash
# 1. Descomprimir el zip
unzip verdik.zip
cd verdik

# 2. Instalar dependencias
npm install

# 3. Configurar las API keys
# Abre el archivo .env.local con tu editor y pega tus keys:
#
#   GROQ_API_KEY=gsk_tu_key_aqui
#   GEMINI_API_KEY=AIza_tu_key_aqui

# 4. Correr en local con Vercel Dev (necesario para que funcionen las API)
npx vercel dev

# o si solo quieres ver la UI sin que funcionen las API:
npm run dev
```

> **Importante:** `npm run dev` solo arranca el frontend (Vite). Para que las funciones serverless de `/api/*` funcionen en local, necesitas `vercel dev`. La primera vez te pedirá hacer login en Vercel.

Visita 👉 **http://localhost:3000**

---

## 3️⃣ Deploy en Vercel (gratis)

### Opción A · Desde Vercel Dashboard (más fácil)

1. Sube tu carpeta `verdik` a un repositorio en GitHub
2. Ve a 👉 https://vercel.com/new
3. Login con GitHub
4. Importa tu repo
5. **MUY IMPORTANTE**: Antes de hacer Deploy, expande la sección **Environment Variables** y agrega:
   - `GROQ_API_KEY` = tu key de Groq
   - `GEMINI_API_KEY` = tu key de Gemini
6. Click en **Deploy**
7. Listo. Tendrás una URL como `https://verdik.vercel.app`

### Opción B · Desde la CLI

```bash
npm i -g vercel
vercel login
vercel              # despliega a preview
vercel --prod       # despliega a producción
```

Configura las env vars en el dashboard de Vercel (Settings → Environment Variables) o con:

```bash
vercel env add GROQ_API_KEY
vercel env add GEMINI_API_KEY
vercel --prod  # redeploy con las nuevas variables
```

---

## 4️⃣ Verificar que todo funciona

Una vez levantado el proyecto, abre estas URLs:

| URL | Qué deberías ver |
|-----|------------------|
| `/` | Pantalla de análisis con el cuadro de captura |
| `/metricas` | Dashboard (vacío al principio) |
| `/archivo` | Histórico (vacío al principio) |
| `/api/salud` | JSON con `groq: true, gemini: true` si las keys están bien |

### Probar cada modo

1. **Texto** → Click en cualquier ejemplo (Injuria, Calumnia...) y luego "Analizar"
2. **Voz** → Click en 🎙️ Voz → "Comenzar grabación" → habla → "Detener y transcribir"
3. **Imagen** → Click en 📸 Imagen → sube un screenshot de WhatsApp/Twitter
4. **PDF** → Click en 📄 PDF → sube cualquier PDF con texto

---

## 🔧 Problemas comunes

### "GROQ_API_KEY no configurada"
- Local: revisa que `.env.local` tenga las keys. Reinicia el servidor.
- Vercel: ve a Settings → Environment Variables y agrégalas. Luego haz redeploy.

### El micrófono no funciona
- El navegador necesita permisos. Acepta el popup que aparece.
- Solo funciona en `localhost` o `https://`. No funciona en `http://` plano (excepto localhost).

### Las imágenes no se analizan
- Verifica que tu key de Gemini esté configurada (es la que hace el OCR)
- Tamaño máximo: 10MB
- Formatos: JPG, PNG, WebP

### Vercel dice "Function timeout"
- El timeout máximo en plan gratis es 30s. El `vercel.json` ya está configurado.
- Si pasa con PDFs grandes, redúcelos antes de subir.

---

## 💡 Tips

- **Privacidad**: el archivo se guarda solo en tu navegador (localStorage). No hay backend que almacene datos.
- **Costo**: con uso normal (50-100 análisis/día) jamás vas a pasar de la capa gratuita.
- **Personalización**: para cambiar nombre, colores, ejemplos → edita `src/utilidades/constantes.js`.
- **Agregar más ejemplos**: edita `src/utilidades/textosEjemplo.js`.

---

## 📞 ¿Algo no funciona?

1. Verifica `/api/salud` → te dice qué motores están conectados
2. Abre la consola del navegador (F12) → busca errores en rojo
3. En Vercel, ve a Logs y revisa la función que falla

---

⚖️ **Verdik · Forensic Intelligence v3.0**

Hecho con cariño desde Cúcuta, Colombia 🇨🇴
