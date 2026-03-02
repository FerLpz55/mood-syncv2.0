import type { EmotionLabel, Recommendation } from "@/types";

// Default recommendations database
const RECOMMENDATIONS: Recommendation[] = [
  {
    id: "rec-1",
    title: "Meditación guiada",
    description: "Toma 5 minutos para una meditación de atención plena. Enfócate en tu respiración.",
    category: "meditation",
    target_emotions: ["sadness", "anger", "fear"],
    duration_minutes: 5,
    icon: "🧘",
  },
  {
    id: "rec-2",
    title: "Caminata corta",
    description: "Sal a caminar 10 minutos. El movimiento ayuda a liberar endorfinas.",
    category: "exercise",
    target_emotions: ["sadness", "anger", "neutral"],
    duration_minutes: 10,
    icon: "🚶",
  },
  {
    id: "rec-3",
    title: "Respiración 4-7-8",
    description: "Inhala 4 segundos, mantén 7 segundos, exhala 8 segundos. Repite 4 veces.",
    category: "breathing",
    target_emotions: ["anger", "fear", "surprise"],
    duration_minutes: 3,
    icon: "🌬️",
  },
  {
    id: "rec-4",
    title: "Escribe 3 cosas positivas",
    description: "Escribe tres cosas buenas que te pasaron hoy, sin importar lo pequeñas que sean.",
    category: "journaling",
    target_emotions: ["sadness", "neutral", "disgust"],
    duration_minutes: 5,
    icon: "📝",
  },
  {
    id: "rec-5",
    title: "Llama a alguien",
    description: "Habla con un amigo o familiar. La conexión social mejora el ánimo.",
    category: "social",
    target_emotions: ["sadness", "fear", "neutral"],
    duration_minutes: 15,
    icon: "📞",
  },
  {
    id: "rec-6",
    title: "Dibuja o colorea",
    description: "Toma colores y dibuja lo primero que se te ocurra. No importa el resultado.",
    category: "creative",
    target_emotions: ["anger", "sadness", "neutral"],
    duration_minutes: 10,
    icon: "🎨",
  },
  {
    id: "rec-7",
    title: "Foto del cielo",
    description: "Sal de casa y toma una foto del cielo. Observa los colores y las nubes.",
    category: "sky_photo",
    target_emotions: ["sadness", "anger", "fear", "neutral", "disgust"],
    duration_minutes: 5,
    icon: "🌤️",
  },
  {
    id: "rec-8",
    title: "Escucha tu canción favorita",
    description: "Pon tu canción favorita y déjate llevar por la música.",
    category: "other",
    target_emotions: ["sadness", "neutral"],
    duration_minutes: 5,
    icon: "🎵",
  },
  {
    id: "rec-9",
    title: "Estiramiento suave",
    description: "Haz estiramientos de cuello, hombros y espalda durante 5 minutos.",
    category: "exercise",
    target_emotions: ["anger", "fear", "neutral"],
    duration_minutes: 5,
    icon: "🤸",
  },
  {
    id: "rec-10",
    title: "Celebra tu logro",
    description: "¡Bien hecho! Cuando te sientas bien, recuerda qué hiciste para llegar aquí.",
    category: "journaling",
    target_emotions: ["joy", "surprise"],
    duration_minutes: 3,
    icon: "🎉",
  },
];

export function getRecommendationsForEmotion(
  emotion: EmotionLabel,
  limit = 4
): Recommendation[] {
  const matched = RECOMMENDATIONS.filter((r) =>
    r.target_emotions.includes(emotion)
  );

  // Shuffle and return limited results
  const shuffled = matched.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, limit);
}

export function getAllRecommendations(): Recommendation[] {
  return RECOMMENDATIONS;
}

export function getRecommendationById(id: string): Recommendation | undefined {
  return RECOMMENDATIONS.find((r) => r.id === id);
}
