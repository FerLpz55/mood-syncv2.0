"use client";

import { useState } from "react";
import { Heart, ArrowRight, ArrowLeft, Sparkles, Check } from "lucide-react";

interface OnboardingData {
  companions: string[];
  freeTime: string[];
  musicPreference: string;
  outdoorFrequency: string;
  stressRelief: string;
  sleepQuality: string;
}

const STEPS = [
  {
    id: "welcome",
    title: "¡Bienvenido a MoodSync!",
    subtitle: "Queremos conocerte un poco para personalizar tu experiencia.",
  },
  {
    id: "companions",
    title: "¿Con quién pasas la mayor parte de tu día?",
    subtitle: "Elige todas las que apliquen.",
    options: [
      { label: "Familia", emoji: "👨‍👩‍👧‍👦" },
      { label: "Amigos", emoji: "👫" },
      { label: "Pareja", emoji: "💑" },
      { label: "Compañeros de trabajo", emoji: "💼" },
      { label: "Mascotas", emoji: "🐾" },
      { label: "Paso tiempo solo/a", emoji: "🧘" },
    ],
    multi: true,
    field: "companions" as const,
  },
  {
    id: "freeTime",
    title: "¿Qué cosas disfrutas hacer en tu tiempo libre?",
    subtitle: "Selecciona lo que más te guste.",
    options: [
      { label: "Leer", emoji: "📚" },
      { label: "Escuchar música", emoji: "🎵" },
      { label: "Hacer ejercicio", emoji: "🏃" },
      { label: "Cocinar", emoji: "🍳" },
      { label: "Ver series/películas", emoji: "🎬" },
      { label: "Dibujar o pintar", emoji: "🎨" },
      { label: "Caminar al aire libre", emoji: "🌳" },
      { label: "Jugar videojuegos", emoji: "🎮" },
      { label: "Meditar", emoji: "🧘" },
      { label: "Pasar tiempo con otros", emoji: "🫂" },
    ],
    multi: true,
    field: "freeTime" as const,
  },
  {
    id: "musicPreference",
    title: "Cuando necesitas relajarte, ¿qué tipo de sonidos prefieres?",
    subtitle: "Esto nos ayuda a sugerirte actividades.",
    options: [
      { label: "Música tranquila", emoji: "🎹" },
      { label: "Sonidos de la naturaleza", emoji: "🌊" },
      { label: "Silencio total", emoji: "🤫" },
      { label: "Música alegre", emoji: "🎸" },
    ],
    multi: false,
    field: "musicPreference" as const,
  },
  {
    id: "outdoorFrequency",
    title: "¿Con qué frecuencia sales al aire libre?",
    subtitle: "No hay respuestas correctas, solo queremos entenderte.",
    options: [
      { label: "Todos los días", emoji: "☀️" },
      { label: "Varias veces a la semana", emoji: "🌤️" },
      { label: "Los fines de semana", emoji: "🌅" },
      { label: "Casi nunca", emoji: "🏠" },
    ],
    multi: false,
    field: "outdoorFrequency" as const,
  },
  {
    id: "stressRelief",
    title: "Cuando te sientes estresado/a, ¿qué haces normalmente?",
    subtitle: "Esto nos ayuda a crear actividades para ti.",
    options: [
      { label: "Hablo con alguien", emoji: "💬" },
      { label: "Hago ejercicio", emoji: "💪" },
      { label: "Respiro profundo", emoji: "🫁" },
      { label: "Me distraigo con algo", emoji: "📱" },
      { label: "Escribo lo que siento", emoji: "📝" },
      { label: "No sé qué hacer", emoji: "🤷" },
    ],
    multi: false,
    field: "stressRelief" as const,
  },
  {
    id: "sleepQuality",
    title: "¿Cómo describes la calidad de tu sueño últimamente?",
    subtitle: "Esto influye en cómo te recomendamos actividades.",
    options: [
      { label: "Duermo muy bien", emoji: "😴" },
      { label: "Más o menos", emoji: "😐" },
      { label: "Me cuesta dormir", emoji: "🌙" },
      { label: "Muy mal", emoji: "😵" },
    ],
    multi: false,
    field: "sleepQuality" as const,
  },
];

export default function OnboardingFlow({
  onComplete,
}: {
  onComplete: (data: OnboardingData) => void;
}) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<OnboardingData>({
    companions: [],
    freeTime: [],
    musicPreference: "",
    outdoorFrequency: "",
    stressRelief: "",
    sleepQuality: "",
  });

  const currentStep = STEPS[step];
  const isFirst = step === 0;
  const isLast = step === STEPS.length - 1;
  const progress = ((step) / (STEPS.length - 1)) * 100;

  function handleSelect(field: string, value: string, multi: boolean) {
    setData((prev) => {
      if (multi) {
        const arr = (prev as unknown as Record<string, unknown>)[field] as string[];
        const newArr = arr.includes(value)
          ? arr.filter((v) => v !== value)
          : [...arr, value];
        return { ...prev, [field]: newArr };
      }
      return { ...prev, [field]: value };
    });
  }

  function isSelected(field: string, value: string): boolean {
    const val = (data as unknown as Record<string, unknown>)[field];
    if (Array.isArray(val)) return val.includes(value);
    return val === value;
  }

  function canProceed(): boolean {
    if (isFirst) return true;
    const s = STEPS[step];
    if (!s.field) return true;
    const val = (data as unknown as Record<string, unknown>)[s.field];
    if (Array.isArray(val)) return val.length > 0;
    return !!val;
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gradient-to-br from-violet-50 via-white to-rose-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* Progress bar */}
      <div className="fixed left-0 top-0 h-1 w-full bg-gray-200 dark:bg-gray-800">
        <div
          className="h-full bg-gradient-to-r from-violet-500 to-rose-500 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="w-full max-w-lg px-6">
        {/* Welcome step */}
        {isFirst && (
          <div className="text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-rose-500 shadow-xl shadow-violet-200 dark:shadow-violet-900/30">
              <Heart className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">
              {currentStep.title}
            </h1>
            <p className="mt-3 text-gray-500 dark:text-gray-400">
              {currentStep.subtitle}
            </p>
            <p className="mt-6 text-sm text-gray-400 dark:text-gray-500">
              Te haremos unas preguntas breves para entenderte mejor. No hay
              respuestas correctas ni incorrectas.
            </p>
          </div>
        )}

        {/* Question steps */}
        {!isFirst && currentStep.options && (
          <div>
            <h2 className="text-center text-xl font-bold text-gray-900 dark:text-white">
              {currentStep.title}
            </h2>
            <p className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">
              {currentStep.subtitle}
            </p>

            <div className="mt-8 grid grid-cols-2 gap-3">
              {currentStep.options.map((opt) => {
                const selected = isSelected(currentStep.field!, opt.label);
                return (
                  <button
                    key={opt.label}
                    onClick={() =>
                      handleSelect(
                        currentStep.field!,
                        opt.label,
                        currentStep.multi!
                      )
                    }
                    className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition-all ${
                      selected
                        ? "border-violet-400 bg-violet-50 shadow-md dark:border-violet-600 dark:bg-violet-950/30"
                        : "border-gray-200 bg-white hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-gray-600"
                    }`}
                  >
                    <span className="text-2xl">{opt.emoji}</span>
                    <span
                      className={`text-sm font-medium ${
                        selected
                          ? "text-violet-700 dark:text-violet-300"
                          : "text-gray-700 dark:text-gray-300"
                      }`}
                    >
                      {opt.label}
                    </span>
                    {selected && (
                      <Check className="ml-auto h-4 w-4 text-violet-500" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="mt-10 flex items-center justify-between">
          {!isFirst ? (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              <ArrowLeft className="h-4 w-4" />
              Atrás
            </button>
          ) : (
            <div />
          )}

          {isLast ? (
            <button
              onClick={() => onComplete(data)}
              disabled={!canProceed()}
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-500 to-rose-500 px-8 py-3 text-sm font-bold text-white shadow-lg shadow-violet-200 transition-all hover:shadow-xl disabled:opacity-50 dark:shadow-violet-900/30"
            >
              <Sparkles className="h-4 w-4" />
              ¡Comenzar!
            </button>
          ) : (
            <button
              onClick={() => setStep((s) => s + 1)}
              disabled={!canProceed()}
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-500 to-rose-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-violet-200 transition-all hover:shadow-xl disabled:opacity-50 dark:shadow-violet-900/30"
            >
              Siguiente
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Step indicator */}
        <div className="mt-6 flex justify-center gap-1.5">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i === step
                  ? "w-6 bg-violet-500"
                  : i < step
                  ? "w-1.5 bg-violet-300 dark:bg-violet-700"
                  : "w-1.5 bg-gray-300 dark:bg-gray-700"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
