import Link from "next/link";
import {
  Heart,
  MessageSquare,
  Brain,
  PawPrint,
  Shield,
  Mic,
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-rose-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 py-4 lg:px-12">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-rose-500">
            <Heart className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold text-gray-900 dark:text-white">
            MoodSync
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
          >
            Iniciar Sesión
          </Link>
          <Link
            href="/register"
            className="rounded-xl bg-gradient-to-r from-violet-500 to-rose-500 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition-all hover:shadow-xl dark:shadow-violet-900/30"
          >
            Registrarse
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-4xl px-6 py-20 text-center lg:py-32">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-violet-100 px-4 py-1.5 text-xs font-medium text-violet-700 dark:bg-violet-900/30 dark:text-violet-400">
          <Brain className="h-3.5 w-3.5" />
          Diario emocional con IA
        </div>
        <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl lg:text-6xl dark:text-white">
          Tu espacio seguro para{" "}
          <span className="bg-gradient-to-r from-violet-600 to-rose-500 bg-clip-text text-transparent">
            sentir
          </span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600 dark:text-gray-400">
          MoodSync te ayuda a reconocer y gestionar tus emociones diarias con un
          diario inteligente, recomendaciones personalizadas y una mascota
          compartida que cuidas con alguien especial.
        </p>
        <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <Link
            href="/register"
            className="w-full rounded-2xl bg-gradient-to-r from-violet-500 to-rose-500 px-8 py-4 text-base font-bold text-white shadow-xl shadow-violet-200 transition-all hover:shadow-2xl sm:w-auto dark:shadow-violet-900/30"
          >
            Comenzar gratis
          </Link>
          <Link
            href="/login"
            className="w-full rounded-2xl border border-gray-200 bg-white/80 px-8 py-4 text-base font-semibold text-gray-700 backdrop-blur transition-all hover:bg-white sm:w-auto dark:border-gray-700 dark:bg-gray-800/80 dark:text-gray-200"
          >
            Ya tengo cuenta
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-5xl px-6 py-16">
        <h2 className="mb-12 text-center text-2xl font-bold text-gray-900 dark:text-white">
          Todo lo que necesitas para tu bienestar
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <Feature
            icon={<MessageSquare className="h-6 w-6" />}
            title="Check-in diario"
            description="Registra tu estado emocional con texto, voz o emojis. Nuestro sistema analiza cómo te sientes."
            color="from-violet-500 to-purple-600"
          />
          <Feature
            icon={<Mic className="h-6 w-6" />}
            title="Entrada por voz"
            description="Habla libremente y el sistema convierte tu voz en texto para analizar tus emociones."
            color="from-blue-500 to-cyan-500"
          />
          <Feature
            icon={<Brain className="h-6 w-6" />}
            title="Análisis con IA"
            description="Inteligencia artificial detecta tu estado emocional y te genera recomendaciones personalizadas."
            color="from-amber-500 to-orange-500"
          />
          <Feature
            icon={<PawPrint className="h-6 w-6" />}
            title="Mascota compartida"
            description="Cuida una mascota virtual con alguien especial. Su felicidad depende de ambos."
            color="from-pink-500 to-rose-500"
          />
          <Feature
            icon={<Shield className="h-6 w-6" />}
            title="Botón de crisis"
            description="Acceso inmediato a recursos de ayuda profesional cuando más lo necesitas."
            color="from-red-500 to-rose-600"
          />
          <Feature
            icon={<Heart className="h-6 w-6" />}
            title="Historial y tendencias"
            description="Visualiza cómo han cambiado tus emociones con gráficas claras y detalladas."
            color="from-emerald-500 to-teal-500"
          />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 px-6 py-8 dark:border-gray-800">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="h-4 w-4 text-violet-500" />
            <span className="text-sm text-gray-500 dark:text-gray-400">
              MoodSync © {new Date().getFullYear()}
            </span>
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500">
            Tu bienestar emocional importa
          </p>
        </div>
      </footer>
    </div>
  );
}

function Feature({
  icon,
  title,
  description,
  color,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
}) {
  return (
    <div className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-all hover:shadow-md dark:border-gray-800 dark:bg-gray-800/50">
      <div
        className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${color} text-white shadow-sm`}
      >
        {icon}
      </div>
      <h3 className="mb-2 text-base font-semibold text-gray-900 dark:text-white">
        {title}
      </h3>
      <p className="text-sm leading-relaxed text-gray-500 dark:text-gray-400">
        {description}
      </p>
    </div>
  );
}
