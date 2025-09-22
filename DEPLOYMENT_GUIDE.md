# Guía de Despliegue - PitchPerfect AI

Esta guía te ayudará a desplegar tu aplicación PitchPerfect AI en producción paso a paso.

## 🎯 Opciones de Despliegue

### 1. Vercel (Recomendado - Más Fácil)
### 2. Netlify (Alternativa Sólida)
### 3. AWS S3 + CloudFront (Escalable)
### 4. Servidor Propio (Control Total)

---

## 🚀 Opción 1: Despliegue en Vercel

### Paso 1: Preparar el Proyecto

```bash
# 1. Asegúrate de estar en el directorio del proyecto
cd pitchperfect-ai

# 2. Crear archivo de build
pnpm run build

# 3. Verificar que el build funciona
pnpm run preview
```

### Paso 2: Configurar Variables de Entorno

Crea un archivo `.env.production` con tus variables de producción:

```env
REACT_APP_SUPABASE_URL=https://tu-proyecto-prod.supabase.co
REACT_APP_SUPABASE_ANON_KEY=tu-supabase-anon-key-prod
REACT_APP_API_BASE_URL=https://api.evoll.es
REACT_APP_ELEVENLABS_API_KEY=tu-elevenlabs-api-key
REACT_APP_ENVIRONMENT=production
```

### Paso 3: Desplegar con Vercel

**Opción A: Desde GitHub (Recomendado)**

1. Sube tu código a GitHub:
```bash
git add .
git commit -m "Ready for deployment"
git push origin main
```

2. Ve a [vercel.com](https://vercel.com) y conecta tu repositorio
3. Configura las variables de entorno en el dashboard de Vercel
4. ¡Despliega automáticamente!

**Opción B: Desde CLI**

```bash
# Instalar Vercel CLI
npm i -g vercel

# Login
vercel login

# Desplegar
vercel

# Configurar variables de entorno
vercel env add REACT_APP_SUPABASE_URL
vercel env add REACT_APP_SUPABASE_ANON_KEY
vercel env add REACT_APP_API_BASE_URL
vercel env add REACT_APP_ELEVENLABS_API_KEY

# Redesplegar con las nuevas variables
vercel --prod
```

### Paso 4: Configurar Dominio Personalizado

1. En el dashboard de Vercel, ve a Settings > Domains
2. Agrega tu dominio: `pitchperfect.ai`
3. Configura los DNS según las instrucciones de Vercel

---

## 🌐 Opción 2: Despliegue en Netlify

### Paso 1: Build del Proyecto

```bash
cd pitchperfect-ai
pnpm run build
```

### Paso 2: Desplegar en Netlify

**Opción A: Drag & Drop**

1. Ve a [netlify.com](https://netlify.com)
2. Arrastra la carpeta `dist/` al área de despliegue
3. Configura las variables de entorno en Site Settings > Environment Variables

**Opción B: Desde GitHub**

1. Conecta tu repositorio GitHub
2. Configura build settings:
   - Build command: `pnpm run build`
   - Publish directory: `dist`
3. Agrega variables de entorno

### Paso 3: Configurar Redirects

Crea `public/_redirects` para SPA routing:

```
/*    /index.html   200
```

---

## ☁️ Opción 3: AWS S3 + CloudFront

### Paso 1: Crear Bucket S3

```bash
# AWS CLI configurado
aws s3 mb s3://pitchperfect-ai-frontend
```

### Paso 2: Configurar Bucket para Web Hosting

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::pitchperfect-ai-frontend/*"
    }
  ]
}
```

### Paso 3: Subir Archivos

```bash
# Build del proyecto
pnpm run build

# Subir a S3
aws s3 sync dist/ s3://pitchperfect-ai-frontend --delete
```

### Paso 4: Configurar CloudFront

1. Crear distribución CloudFront
2. Origin: Tu bucket S3
3. Default Root Object: `index.html`
4. Error Pages: 404 → `/index.html` (para SPA routing)

---

## 🖥️ Opción 4: Servidor Propio

### Paso 1: Preparar Servidor

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install nginx nodejs npm

# Instalar pnpm
npm install -g pnpm
```

### Paso 2: Configurar Nginx

```nginx
# /etc/nginx/sites-available/pitchperfect
server {
    listen 80;
    server_name pitchperfect.ai www.pitchperfect.ai;
    
    root /var/www/pitchperfect-ai;
    index index.html;
    
    # SPA routing
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # Gzip compression
    gzip on;
    gzip_types text/css application/javascript application/json;
    
    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### Paso 3: Desplegar

```bash
# Clonar proyecto en servidor
git clone https://github.com/tu-usuario/pitchperfect-ai.git
cd pitchperfect-ai

# Instalar dependencias
pnpm install

# Build para producción
pnpm run build

# Copiar archivos
sudo cp -r dist/* /var/www/pitchperfect-ai/

# Habilitar sitio
sudo ln -s /etc/nginx/sites-available/pitchperfect /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### Paso 4: SSL con Let's Encrypt

```bash
# Instalar Certbot
sudo apt install certbot python3-certbot-nginx

# Obtener certificado
sudo certbot --nginx -d pitchperfect.ai -d www.pitchperfect.ai
```

---

## 🔧 Configuración Post-Despliegue

### 1. Verificar Variables de Entorno

Asegúrate de que todas las variables estén configuradas:

```bash
# Verificar en el navegador (DevTools > Console)
console.log('API URL:', process.env.REACT_APP_API_BASE_URL)
console.log('Supabase URL:', process.env.REACT_APP_SUPABASE_URL)
```

### 2. Configurar CORS en Backend

Tu backend debe permitir el dominio de producción:

```javascript
// Ejemplo para Express.js
const cors = require('cors')

app.use(cors({
  origin: [
    'https://pitchperfect.ai',
    'https://www.pitchperfect.ai',
    'http://localhost:5173' // Para desarrollo
  ]
}))
```

### 3. Configurar Supabase RLS

```sql
-- Habilitar Row Level Security
ALTER TABLE roleplay_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE roleplay_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE roleplay_feedback ENABLE ROW LEVEL SECURITY;

-- Políticas de ejemplo
CREATE POLICY "Users can view own sessions" ON roleplay_sessions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own sessions" ON roleplay_sessions
  FOR INSERT WITH CHECK (auth.uid() = user_id);
```

### 4. Configurar Monitoreo

**Sentry para Error Tracking:**

```bash
npm install @sentry/react
```

```javascript
// src/main.jsx
import * as Sentry from "@sentry/react"

Sentry.init({
  dsn: "tu-sentry-dsn",
  environment: process.env.REACT_APP_ENVIRONMENT
})
```

**Google Analytics:**

```javascript
// src/utils/analytics.js
export const gtag = (...args) => {
  window.gtag && window.gtag(...args)
}

export const trackEvent = (action, category, label) => {
  gtag('event', action, {
    event_category: category,
    event_label: label
  })
}
```

---

## 🧪 Testing en Producción

### Checklist de Verificación

- [ ] Login funciona correctamente
- [ ] Dashboard carga todos los escenarios
- [ ] Role-play inicia sin errores
- [ ] Audio funciona (micrófono y síntesis)
- [ ] Feedback se genera correctamente
- [ ] Navegación entre páginas funciona
- [ ] Responsive design en móviles
- [ ] Velocidad de carga < 3 segundos
- [ ] HTTPS configurado correctamente
- [ ] Variables de entorno configuradas

### Herramientas de Testing

```bash
# Lighthouse para performance
npm install -g lighthouse
lighthouse https://pitchperfect.ai

# Test de velocidad
curl -o /dev/null -s -w "%{time_total}\n" https://pitchperfect.ai
```

---

## 🔄 CI/CD Automatizado

### GitHub Actions

Crea `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        
    - name: Install pnpm
      run: npm install -g pnpm
      
    - name: Install dependencies
      run: pnpm install
      
    - name: Build
      run: pnpm run build
      env:
        REACT_APP_SUPABASE_URL: ${{ secrets.SUPABASE_URL }}
        REACT_APP_SUPABASE_ANON_KEY: ${{ secrets.SUPABASE_ANON_KEY }}
        REACT_APP_API_BASE_URL: ${{ secrets.API_BASE_URL }}
        REACT_APP_ELEVENLABS_API_KEY: ${{ secrets.ELEVENLABS_API_KEY }}
        
    - name: Deploy to Vercel
      uses: amondnet/vercel-action@v20
      with:
        vercel-token: ${{ secrets.VERCEL_TOKEN }}
        vercel-org-id: ${{ secrets.ORG_ID }}
        vercel-project-id: ${{ secrets.PROJECT_ID }}
        vercel-args: '--prod'
```

---

## 🚨 Solución de Problemas

### Errores Comunes

**1. Página en blanco después del despliegue**
```bash
# Verificar rutas en build
# Asegurar que el servidor sirve index.html para todas las rutas
```

**2. API calls fallan**
```bash
# Verificar CORS
# Comprobar variables de entorno
# Revisar logs del backend
```

**3. Audio no funciona**
```bash
# HTTPS es requerido para audio en producción
# Verificar permisos de micrófono
# Comprobar API key de ElevenLabs
```

### Logs y Debugging

```javascript
// Habilitar logs detallados
if (process.env.REACT_APP_DEBUG_MODE === 'true') {
  console.log('Debug mode enabled')
  // Logs adicionales
}
```

---

## 📊 Monitoreo y Mantenimiento

### Métricas Importantes

- **Uptime**: > 99.9%
- **Response Time**: < 2 segundos
- **Error Rate**: < 1%
- **User Satisfaction**: Feedback positivo

### Herramientas Recomendadas

- **Uptime**: UptimeRobot, Pingdom
- **Performance**: Google PageSpeed, GTmetrix
- **Errors**: Sentry, LogRocket
- **Analytics**: Google Analytics, Mixpanel

### Actualizaciones

```bash
# Script de actualización
#!/bin/bash
git pull origin main
pnpm install
pnpm run build
# Desplegar según tu método elegido
```

---

## ✅ Checklist Final

- [ ] Dominio configurado y funcionando
- [ ] HTTPS habilitado
- [ ] Variables de entorno en producción
- [ ] CORS configurado en backend
- [ ] Base de datos Supabase configurada
- [ ] Monitoreo implementado
- [ ] Backup strategy definida
- [ ] Documentación actualizada
- [ ] Team notificado del despliegue

¡Tu aplicación PitchPerfect AI está lista para producción! 🎉
