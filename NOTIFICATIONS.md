# Sistema de Notificaciones MoodSync

Este documento explica cómo funciona el sistema de notificaciones automáticas y cómo desplegarlo.

## 🏗️ Arquitectura

El sistema de notificaciones tiene 3 componentes principales:

### 1. **Motory de Notificaciones** (`lib/services/notification-engine.ts`)
- Contiene la lógica reutilizable para procesar notificaciones
- Funciones independientes que pueden ejecutarse en cualquier entorno
- Disponible para Node.js / TypeScript

### 2. **Endpoint Local** (`app/api/admin/trigger-notifications/route.ts`)
- Para testing y desarrollo en tu máquina local
- Ejecuta instantáneamente cuando lo llames
- Protegido con un token secreto

### 3. **Supabase Edge Function** (`supabase/functions/send-notifications/`)
- Desplegable en Supabase (serverless)
- Ideal para ejecutarse con cron jobs
- También disponible en otros servicios (Vercel, Railway, etc.)

## 🚀 Uso Local (Testing)

### 1. Obtener la Service Role Key

La service role key te permite crear notificaciones con permisos elevados. Necesita estar en tu `.env.local`:

```bash
# Ve a tu proyecto Supabase
# https://app.supabase.com/project/[project-id]/settings/api

# Copia la "Service Role Key" (bajo "Project API keys")
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...
```

### 2. Llamar al endpoint de testing

```bash
# Ejecutar notificaciones manualmente
curl -X POST http://localhost:3000/api/admin/trigger-notifications \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer dev-secret"

# Respuesta:
# {
#   "success": true,
#   "message": "Notifications processed successfully",
#   "report": {
#     "processed": 5,
#     "created": 2,
#     "errors": 0,
#     "details": [...]
#   }
# }
```

### 3. Automatizar las notificaciones localmente (Opcional)

Usa una herramienta como `node-cron` para ejecutarlas periódicamente:

```typescript
import cron from 'node-cron';

// Ejecutar cada 6 horas
cron.schedule('0 */6 * * *', async () => {
  await fetch('http://localhost:3000/api/admin/trigger-notifications', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer dev-secret'
    }
  });
});
```

## 🌐 Desplegar en Producción

### Opción A: Supabase Edge Functions (Recomendado)

Edge Functions es serverless dentro de Supabase y es la forma más segura de desplegar.

#### Pasos:

1. **Instalar Supabase CLI:**
   ```bash
   npm install -g supabase
   ```

2. **Inicializar (si no está hecho):**
   ```bash
   supabase init
   ```

3. **Deployar la función:**
   ```bash
   supabase functions deploy send-notifications \
     --project-id zgactztqslyhfosdhybo
   ```

4. **Configurar variables de entorno en Supabase:**
   ```bash
   supabase secrets set \
     --project-id zgactztqslyhfosdhybo \
     NOTIFICATION_SECRET_KEY="tu-clave-secreta-aqui"
   ```

5. **Configurar Cron Job (si Supabase lo soporta):**
   
   O usar un servicio externo como:
   - [Easycron](https://www.easycron.com/)
   - [cron-job.org](https://cron-job.org/)
   
   Llama cada 6 horas:
   ```
   POST https://zgactztqslyhfosdhybo.functions.supabase.co/send-notifications
   Header: Authorization: Bearer tu-clave-secreta-aqui
   ```

### Opción B: Vercel Cron Jobs

Vercel permite cron jobs nativamente en la versión Pro.

1. **Crear archivo de cron en `vercel.json`:**
   ```json
   {
     "crons": [
       {
         "path": "/api/admin/trigger-notifications",
         "schedule": "0 */6 * * *"
       }
     ]
   }
   ```

2. **Configurar variable de entorno:**
   ```bash
   vercel env add SUPABASE_SERVICE_ROLE_KEY
   vercel env add CRON_SECRET
   ```

3. **Deployar:**
   ```bash
   vercel deploy
   ```

### Opción C: Railway / Render.com

Ambos soportan despliegue con cron jobs.

1. **Deployar tu aplicación Next.js**
2. **Configurar un cron job externo** que llame a tu endpoint:
   ```
   POST https://tu-dominio.com/api/admin/trigger-notifications
   ```

## 🔐 Seguridad

### En Desarrollo:
```javascript
// Solo verifica el token si no es desarrollo
if (process.env.NODE_ENV === "production") {
  // Validar token
}
```

### En Producción:
```javascript
// Siempre validar con un token secreto fuerte
const expectedToken = process.env.CRON_SECRET;
if (!authHeader?.includes(expectedToken)) {
  return 401; // Unauthorized
}
```

## 📊 Reglas de Notificación

Actualmente implementadas:

### 1. **Recordatorio de Inactividad**
- Se envía si el usuario no ha hecho check-in en más de 2 días
- Máximo una vez cada 24 horas
- Tipo: `reminder` 🕐

### 2. **Celebración de Mascota**
- Se envía cuando el usuario completa una actividad
- Máximo una vez cada 24 horas
- Tipo: `pet` 🐱

### 🔄 Cómo Añadir Nuevas Reglas

Edita `/lib/services/notification-engine.ts` en la función `processAllNotifications()`:

```typescript
// Regla 3: Mi nueva regla
if (/* tu condición */) {
  const hasRecent = await recentNotificationExists(
    supabase,
    user.id,
    "tu-tipo",
    24  // máximo cada 24 horas
  );

  if (!hasRecent) {
    await createNotification(supabase, {
      user_id: user.id,
      type: "tu-tipo",  // debe existir en el schema
      title: "Título",
      message: "Mensaje",
      read: false,
    });
  }
}
```

## 📝 Troubleshooting

### Error: "Missing SUPABASE_SERVICE_ROLE_KEY"
- Verifica que esté en `.env.local`
- Vuelve a iniciar `npm run dev`

### No se crean notificaciones
- Verifica que haya usuarios con rol `patient`
- Verifica que la tabla `notifications` esté incluida en RLS

### Las notificaciones se crean múltiples veces
- Aumenta el `hoursAgo` en `recentNotificationExists()`
- O añade más validaciones antes de `createNotification()`

## 🧪 Testing

```bash
# Test local
curl -X POST http://localhost:3000/api/admin/trigger-notifications \
  -H "Authorization: Bearer dev-secret"

# Test con Supabase CLI (después de deployar)
supabase functions invoke send-notifications \
  --project-id zgactztqslyhfosdhybo \
  --auth-header "Bearer tu-clave"
```

---

Para más información, consulta:
- [Supabase Edge Functions](https://supabase.com/docs/guides/functions)
- [Vercel Cron Jobs](https://vercel.com/docs/crons)
- [Schedule Next.js API Routes](https://vercel.com/docs/crons#nextjs-api-routes)
