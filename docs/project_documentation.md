# MoodSync — Documentación del Proyecto

## Descripción

**MoodSync** es una aplicación de diario emocional inteligente que ayuda a las personas a gestionar su salud emocional. Los usuarios pueden registrar su estado de ánimo mediante texto o voz, recibir recomendaciones personalizadas y compartir una mascota virtual con alguien especial.

## Tecnologías

| Categoría | Tecnología |
|-----------|-----------|
| Frontend | Next.js 16, React 19, Tailwind CSS v4 |
| Backend | Supabase (autenticación + base de datos) |
| Análisis IA | HuggingFace API (sentiment analysis) |
| Voz (STT) | Web Speech API |
| Voz (TTS) | ElevenLabs API (eleven_multilingual_v2) |
| Gráficas | Recharts |
| Estado | Zustand |
| Notificaciones | react-hot-toast |
| Iconos | Lucide React |
| Despliegue | Vercel |

## Requisitos

- Node.js 18+
- Cuenta de [Supabase](https://supabase.com)
- (Opcional) API Key de HuggingFace
- (Opcional) API Key de ElevenLabs

## Instalación

```bash
# 1. Clonar repositorio
git clone <repo-url>
cd mood-sync

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
# Copiar .env.local y agregar tus claves:
# NEXT_PUBLIC_SUPABASE_URL=...
# NEXT_PUBLIC_SUPABASE_ANON_KEY=...
# HUGGINGFACE_API_KEY=...
# ELEVENLABS_API_KEY=...

# 4. Configurar base de datos
# Ejecutar supabase/schema.sql en el SQL Editor de Supabase

# 5. Iniciar servidor de desarrollo
npm run dev
```

## Estructura del Proyecto

```
mood-sync/
├── app/                          # Next.js App Router
│   ├── page.tsx                  # Landing page
│   ├── layout.tsx                # Root layout con Theme + Toast
│   ├── login/page.tsx            # Página de login
│   ├── register/page.tsx         # Página de registro
│   ├── auth/callback/route.ts    # OAuth callback
│   ├── api/                      # API Routes
│   │   ├── profile/route.ts      # CRUD perfil
│   │   ├── checkin/route.ts      # Check-ins emocionales
│   │   ├── sentiment/route.ts    # Análisis de sentimiento
│   │   ├── recommendations/      # Recomendaciones
│   │   ├── activities/route.ts   # Actividades del usuario
│   │   ├── pet/route.ts          # Mascota compartida
│   │   ├── verify-sky/route.ts   # Verificación foto del cielo
│   │   ├── tts/route.ts          # Text-to-Speech
│   │   └── admin/                # Rutas admin
│   │       ├── patients/route.ts
│   │       └── stats/route.ts
│   └── dashboard/                # Dashboard (protegido)
│       ├── layout.tsx            # Layout con Sidebar
│       ├── page.tsx              # Home (Patient/Admin)
│       ├── checkin/page.tsx      # Check-in emocional
│       ├── recommendations/      # Actividades
│       ├── pet/page.tsx          # Mascota compartida
│       ├── history/page.tsx      # Historial + gráficas
│       ├── crisis/page.tsx       # Botón de crisis
│       ├── notifications/        # Notificaciones
│       ├── settings/page.tsx     # Ajustes
│       ├── patients/page.tsx     # Admin: pacientes
│       └── stats/page.tsx        # Admin: estadísticas
├── components/                   # Componentes reutilizables
│   ├── CheckIn/VoiceInput.tsx    # Entrada por voz
│   ├── dashboard/                # Dashboards por rol
│   ├── layout/Sidebar.tsx        # Sidebar + navegación
│   └── providers/ThemeProvider   # Modo claro/oscuro
├── lib/                          # Lógica de negocio
│   ├── supabase/                 # Clientes Supabase
│   ├── services/                 # Servicios backend
│   │   ├── auth.ts               # Autenticación
│   │   ├── database.ts           # Consultas DB
│   │   ├── sentiment.ts          # Análisis emocional
│   │   ├── recommendations.ts    # Motor de recomendaciones
│   │   └── shared-pet.ts         # Mascota compartida
│   ├── store.ts                  # Estado global (Zustand)
│   └── utils.ts                  # Utilidades
├── types/index.ts                # Tipos TypeScript
├── supabase/schema.sql           # Schema de base de datos
└── middleware.ts                  # Auth middleware
```

## Roles de Usuario

### Paciente
- Check-in diario (texto + voz + emojis)
- Ver recomendaciones personalizadas
- Completar actividades (incluyendo "Foto del cielo")
- Mascota compartida con otra persona
- Historial emocional con gráficas
- Botón de crisis con recursos de ayuda
- Notificaciones personalizadas
- Ajustes de perfil y tema

### Administrador
- Panel con estadísticas globales
- Lista de pacientes y su estado emocional
- Gráficas de distribución emocional
- Actividad diaria de la plataforma

## Funcionalidades Clave

### Análisis de Sentimiento
Se usa la API de HuggingFace (`j-hartmann/emotion-english-distilroberta-base`) para clasificar emociones. Si no hay API key, se usa un fallback con keywords en español/inglés.

### Mascota Compartida
- Una persona crea la mascota y obtiene un código de invitación
- La segunda persona se une con el código (máximo 2 personas)
- La felicidad depende de las actividades completadas por ambos
- Si la felicidad es < 30%, se sugiere platicar con el compañero

### Verificación de Foto del Cielo
Se usa la API de HuggingFace (`google/vit-base-patch16-224`) para clasificar si una imagen subida corresponde a un cielo.

### Botón de Crisis
Acceso rápido a líneas de ayuda profesional con números de teléfono y enlaces directos.

## Base de Datos

Ejecutar `supabase/schema.sql` en el SQL Editor de Supabase. Incluye:
- Tablas: `profiles`, `check_ins`, `user_activities`, `shared_pets`, `notifications`
- Row Level Security (RLS) con políticas RBAC
- Trigger para crear perfil automáticamente al registrarse
- Índices optimizados

## Despliegue en Vercel

```bash
# Conectar con Vercel
npx vercel

# Configurar variables de entorno en Vercel Dashboard
# Desplegar
npx vercel --prod
```

## Variables de Entorno

| Variable | Descripción | Requerida |
|----------|-------------|-----------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase | Sí |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key de Supabase | Sí |
| `HUGGINGFACE_API_KEY` | API Key de HuggingFace | No* |
| `ELEVENLABS_API_KEY` | API Key de ElevenLabs | No* |

*Sin estas keys, la app usa fallbacks para desarrollo.
