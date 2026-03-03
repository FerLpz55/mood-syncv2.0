"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Wind,
  Music,
  Palette,
  Brain,
  Camera,
  Sparkles,
  ChevronRight,
} from "lucide-react";

const ACTIVITIES = [
  {
    id: "breathing",
    title: "Ejercicio de Respiración",
    description: "Técnica 4-7-8 con animación guiada para reducir la ansiedad.",
    icon: Wind,
    color: "from-sky-400 to-blue-500",
    bgLight: "bg-sky-50",
    bgDark: "dark:bg-sky-950/30",
    href: "/dashboard/activities/breathing",
    duration: "5 min",
    emoji: "🌬️",
  },
  {
    id: "music",
    title: "Escuchar Música",
    description: "Relájate con una canción suave y tranquilizadora.",
    icon: Music,
    color: "from-rose-400 to-pink-500",
    bgLight: "bg-rose-50",
    bgDark: "dark:bg-rose-950/30",
    href: "/dashboard/activities/music",
    duration: "5 min",
    emoji: "🎵",
  },
  {
    id: "drawing",
    title: "Dibujar",
    description: "Expresa tus emociones a través del arte libre en un lienzo digital.",
    icon: Palette,
    color: "from-amber-400 to-orange-500",
    bgLight: "bg-amber-50",
    bgDark: "dark:bg-amber-950/30",
    href: "/dashboard/activities/drawing",
    duration: "10 min",
    emoji: "🎨",
  },
  {
    id: "meditation",
    title: "Meditación Guiada",
    description: "Sesión con instrucciones de voz y música de fondo relajante.",
    icon: Brain,
    color: "from-violet-400 to-purple-500",
    bgLight: "bg-violet-50",
    bgDark: "dark:bg-violet-950/30",
    href: "/dashboard/activities/meditation",
    duration: "8 min",
    emoji: "🧘",
  },
  {
    id: "sky-photo",
    title: "Foto del Cielo",
    description: "Sal, mira hacia arriba y captura el cielo. Recibe una frase inspiradora.",
    icon: Camera,
    color: "from-teal-400 to-emerald-500",
    bgLight: "bg-teal-50",
    bgDark: "dark:bg-teal-950/30",
    href: "/dashboard/activities/sky-photo",
    duration: "5 min",
    emoji: "🌤️",
  },
];

const INTRO_QUESTIONS = [
  {
    question: "¿Qué estás buscando en este momento?",
    options: [
      { label: "Calmarme", emoji: "😌", activities: ["breathing", "meditation", "music"] },
      { label: "Expresarme", emoji: "🎭", activities: ["drawing", "sky-photo"] },
      { label: "Distraerme", emoji: "🌈", activities: ["music", "drawing", "sky-photo"] },
      { label: "Ver todo", emoji: "👀", activities: ACTIVITIES.map((a) => a.id) },
    ],
  },
];

export default function ActivitiesPage() {
  const router = useRouter();
  const [answered, setAnswered] = useState(false);
  const [filteredIds, setFilteredIds] = useState<string[]>(
    ACTIVITIES.map((a) => a.id)
  );

  function handleAnswer(activityIds: string[]) {
    setFilteredIds(activityIds);
    setAnswered(true);
  }

  const displayed = ACTIVITIES.filter((a) => filteredIds.includes(a.id));

  if (!answered) {
    const q = INTRO_QUESTIONS[0];
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-8">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-rose-500">
            <Sparkles className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {q.question}
          </h1>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Selecciona una opción y te mostraré las mejores actividades para ti.
          </p>
        </div>

        <div className="grid w-full max-w-md gap-3">
          {q.options.map((opt) => (
            <button
              key={opt.label}
              onClick={() => handleAnswer(opt.activities)}
              className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 text-left transition-all hover:border-violet-300 hover:shadow-md dark:border-gray-700 dark:bg-gray-800 dark:hover:border-violet-600"
            >
              <span className="text-3xl">{opt.emoji}</span>
              <span className="text-base font-medium text-gray-900 dark:text-white">
                {opt.label}
              </span>
              <ChevronRight className="ml-auto h-5 w-5 text-gray-400" />
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Actividades
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Elige una actividad y tómate un momento para ti.
          </p>
        </div>
        <button
          onClick={() => setAnswered(false)}
          className="text-sm text-violet-600 hover:underline dark:text-violet-400"
        >
          Cambiar filtro
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {displayed.map((activity) => (
          <button
            key={activity.id}
            onClick={() => router.push(activity.href)}
            className={`group relative flex flex-col gap-3 overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 text-left transition-all hover:shadow-lg dark:border-gray-700 dark:bg-gray-800`}
          >
            <div className="flex items-start justify-between">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${activity.color} text-white`}
              >
                <activity.icon className="h-6 w-6" />
              </div>
              <span className="text-xs font-medium text-gray-400">
                {activity.duration}
              </span>
            </div>
            <div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                {activity.emoji} {activity.title}
              </h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {activity.description}
              </p>
            </div>
            <div className="mt-auto flex items-center gap-1 text-sm font-medium text-violet-600 dark:text-violet-400">
              Comenzar
              <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
