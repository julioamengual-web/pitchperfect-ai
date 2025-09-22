# PitchPerfect AI - Frontend

Una aplicación web moderna para entrenamiento conversacional con IA, especializada en role-plays de ventas, networking y entrevistas profesionales.

## 🚀 Características Principales

- **Role-Playing Interactivo**: Conversaciones en tiempo real con agentes de IA especializados
- **Dos Modos de Entrenamiento**: 
  - **Aprendizaje**: Feedback instantáneo después de cada mensaje
  - **Streaming**: Conversación fluida con feedback al final
- **Multiidioma**: Soporte completo para español e inglés
- **Audio Integrado**: Reconocimiento de voz y síntesis de voz con ElevenLabs
- **Feedback Personalizado**: Evaluación profesional y lingüística
- **Interfaz Moderna**: Diseño responsive con Tailwind CSS y shadcn/ui

## 🛠️ Stack Tecnológico

- **Frontend**: React 18 + Vite
- **Styling**: Tailwind CSS + shadcn/ui
- **Routing**: React Router DOM
- **Icons**: Lucide React
- **Audio**: Web Speech API + ElevenLabs
- **Backend**: Integración con APIs existentes
- **Base de Datos**: Supabase (PostgreSQL)

## 📋 Requisitos Previos

- Node.js 18+ 
- pnpm (recomendado) o npm
- Cuenta de Supabase configurada
- API Key de ElevenLabs
- Acceso a tu backend existente de evoll.es

## 🔧 Instalación y Configuración

### 1. Clonar e Instalar Dependencias

```bash
# El proyecto ya está creado, solo instalar dependencias si es necesario
cd pitchperfect-ai
pnpm install
```

### 2. Configurar Variables de Entorno

```bash
# Copiar el archivo de ejemplo
cp .env.example .env

# Editar .env con tus valores reales
nano .env
```

**Variables críticas a configurar:**

```env
# Supabase (tu proyecto existente)
REACT_APP_SUPABASE_URL=https://tu-proyecto.supabase.co
REACT_APP_SUPABASE_ANON_KEY=tu-supabase-anon-key

# Tu API backend existente
REACT_APP_API_BASE_URL=https://api.evoll.es

# ElevenLabs para Text-to-Speech
REACT_APP_ELEVENLABS_API_KEY=tu-elevenlabs-api-key
```

### 3. Configurar Base de Datos (Supabase)

Ejecuta estos esquemas SQL en tu proyecto Supabase:

```sql
-- Tabla de usuarios (si no existe)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de escenarios
CREATE TABLE scenarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  ai_persona JSONB,
  initial_message TEXT,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de sesiones de role-play
CREATE TABLE roleplay_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  scenario_id UUID REFERENCES scenarios(id),
  mode TEXT NOT NULL, -- 'learning' or 'streaming'
  status TEXT DEFAULT 'active', -- 'active', 'completed', 'cancelled'
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ended_at TIMESTAMP WITH TIME ZONE
);

-- Tabla de mensajes
CREATE TABLE roleplay_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES roleplay_sessions(id),
  sender_id TEXT NOT NULL, -- user_id or 'ai'
  sender_type TEXT NOT NULL, -- 'user' or 'ai'
  content TEXT NOT NULL,
  message_type TEXT DEFAULT 'text', -- 'text', 'voice'
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de feedback
CREATE TABLE roleplay_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES roleplay_sessions(id),
  message_id UUID REFERENCES roleplay_messages(id),
  feedback_type TEXT NOT NULL, -- 'positive', 'suggestion', 'correction'
  feedback_content TEXT NOT NULL,
  score DECIMAL(3,1), -- 0.0 to 10.0
  suggestions JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de documentos de usuario
CREATE TABLE user_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  document_type TEXT NOT NULL, -- 'presentation', 'audio', 'document'
  file_size INTEGER,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 4. Insertar Datos de Ejemplo

```sql
-- Insertar escenarios de ejemplo
INSERT INTO scenarios (name, description, category, difficulty, initial_message) VALUES
('Demo de Producto', 'Presenta las características de tu producto a un cliente potencial', 'sales', 'Intermedio', 'Hola, he oído hablar de su producto y me gustaría saber más. ¿Podría contarme sobre las características principales?'),
('Llamada de Prospección', 'Contacta a un prospecto por primera vez', 'sales', 'Básico', 'Buenas tardes, veo que me ha llamado. ¿En qué puedo ayudarle?'),
('Discusión de Precios', 'Negocia opciones de precios con un cliente existente', 'sales', 'Avanzado', 'Hola, he estado revisando su propuesta y me parece un poco cara. ¿Hay alguna flexibilidad en el precio?'),
('Negociación', 'Cierra un trato con un cliente potencial', 'sales', 'Avanzado', 'Estamos interesados en su propuesta, pero necesitamos discutir algunos términos antes de proceder.');
```

## 🚀 Desarrollo

### Iniciar el Servidor de Desarrollo

```bash
pnpm run dev --host
```

La aplicación estará disponible en `http://localhost:5173`

### Comandos Disponibles

```bash
# Desarrollo
pnpm run dev          # Servidor de desarrollo
pnpm run dev --host   # Servidor accesible desde la red

# Construcción
pnpm run build        # Build para producción
pnpm run preview      # Preview del build

# Linting y Formato
pnpm run lint         # Ejecutar ESLint
```

## 🏗️ Estructura del Proyecto

```
pitchperfect-ai/
├── public/                 # Archivos estáticos
├── src/
│   ├── assets/            # Imágenes, logos, etc.
│   ├── components/        # Componentes React
│   │   ├── ui/           # Componentes de shadcn/ui
│   │   ├── Dashboard.jsx  # Dashboard principal
│   │   ├── Login.jsx     # Pantalla de login
│   │   └── RolePlay.jsx  # Interfaz de role-play
│   ├── services/         # Servicios de API
│   │   ├── api.js        # Cliente API general
│   │   ├── supabase.js   # Cliente Supabase
│   │   └── audio.js      # Servicios de audio
│   ├── App.jsx           # Componente principal
│   ├── App.css           # Estilos globales
│   └── main.jsx          # Punto de entrada
├── .env.example          # Variables de entorno ejemplo
├── package.json          # Dependencias
└── README.md            # Este archivo
```

## 🔌 Integración con Backend

### Endpoints Requeridos en tu Backend

La aplicación espera estos endpoints en tu API backend:

```
POST /auth/login              # Autenticación
GET  /auth/me                 # Usuario actual
POST /roleplay/start          # Iniciar sesión
POST /roleplay/message        # Enviar mensaje
POST /roleplay/ai-response    # Obtener respuesta IA
GET  /roleplay/feedback/:id   # Obtener feedback
POST /speech/transcribe       # Speech-to-text
POST /speech/synthesize       # Text-to-speech
GET  /scenarios               # Obtener escenarios
GET  /user/progress          # Progreso del usuario
```

### Ejemplo de Respuesta de API

```json
{
  "success": true,
  "data": {
    "session_id": "uuid",
    "ai_response": "Respuesta del agente IA",
    "feedback": {
      "type": "positive",
      "content": "Excelente manejo de la objeción",
      "score": 8.5
    }
  }
}
```

## 🎯 Integración con tus Agentes IA

### Configuración de Agentes

En tu backend, configura estos endpoints para conectar con tus agentes existentes:

```javascript
// Ejemplo de integración con tus agentes
const agents = {
  dialogue: 'https://api.evoll.es/agents/dialogue',
  feedback: 'https://api.evoll.es/agents/feedback',
  roleplay: 'https://api.evoll.es/agents/roleplay'
}

// Función para obtener respuesta del agente
async function getAIResponse(message, context) {
  const response = await fetch(agents.dialogue, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: message,
      context: context,
      scenario: 'sales_demo'
    })
  })
  
  return response.json()
}
```

## 🔊 Configuración de Audio

### ElevenLabs

1. Crea una cuenta en [ElevenLabs](https://elevenlabs.io)
2. Obtén tu API key
3. Configura `REACT_APP_ELEVENLABS_API_KEY` en tu `.env`

### Voces Recomendadas

```javascript
const voices = {
  spanish: {
    male: 'pNInz6obpgDQGcFmaJgB',    // Adam (multilingual)
    female: '21m00Tcm4TlvDq8ikWAM'   // Rachel (multilingual)
  },
  english: {
    male: 'pNInz6obpgDQGcFmaJgB',
    female: '21m00Tcm4TlvDq8ikWAM'
  }
}
```

## 🚀 Despliegue

### Opción 1: Vercel (Recomendado)

```bash
# Instalar Vercel CLI
npm i -g vercel

# Desplegar
vercel

# Configurar variables de entorno en Vercel dashboard
```

### Opción 2: Netlify

```bash
# Build para producción
pnpm run build

# Subir la carpeta dist/ a Netlify
```

### Opción 3: Servidor Propio

```bash
# Build
pnpm run build

# Servir archivos estáticos desde dist/
# Configurar nginx/apache para SPA routing
```

### Variables de Entorno en Producción

Asegúrate de configurar todas las variables de entorno en tu plataforma de despliegue:

- `REACT_APP_SUPABASE_URL`
- `REACT_APP_SUPABASE_ANON_KEY`
- `REACT_APP_API_BASE_URL`
- `REACT_APP_ELEVENLABS_API_KEY`

## 🔐 Seguridad

### Consideraciones Importantes

1. **API Keys**: Nunca expongas API keys sensibles en el frontend
2. **CORS**: Configura CORS en tu backend para permitir el dominio del frontend
3. **Autenticación**: Usa JWT tokens con expiración
4. **Rate Limiting**: Implementa rate limiting en tu backend
5. **Validación**: Valida todos los inputs tanto en frontend como backend

## 🐛 Solución de Problemas

### Problemas Comunes

**Error de CORS**
```bash
# Solución: Configurar CORS en tu backend
Access-Control-Allow-Origin: https://tu-dominio.com
```

**Audio no funciona**
```bash
# Verificar permisos de micrófono
# Usar HTTPS en producción (requerido para audio)
```

**Supabase connection error**
```bash
# Verificar URL y API key
# Comprobar reglas RLS en Supabase
```

### Logs de Debug

```javascript
// Habilitar logs en desarrollo
REACT_APP_DEBUG_MODE=true
REACT_APP_ENABLE_CONSOLE_LOGS=true
```

## 📈 Próximas Funcionalidades

- [ ] Gamificación completa
- [ ] Foro comunitario
- [ ] Panel de administración
- [ ] Análisis de progreso avanzado
- [ ] Integración con más proveedores de IA
- [ ] Soporte para más idiomas
- [ ] App móvil (React Native)

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## 📞 Soporte

Para soporte técnico o preguntas:

- Email: soporte@pitchperfect.ai
- Documentación: [docs.pitchperfect.ai](https://docs.pitchperfect.ai)
- Issues: [GitHub Issues](https://github.com/tu-usuario/pitchperfect-ai/issues)

---

**Desarrollado con ❤️ para mejorar las habilidades conversacionales con IA**
