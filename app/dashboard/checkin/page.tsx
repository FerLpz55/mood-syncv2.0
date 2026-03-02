"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import VoiceInput from "@/components/CheckIn/VoiceInput";
import { Send, Loader2, Sparkles } from "lucide-react";
import type { CheckIn, EmotionLabel, Recommendation } from "@/types";

const QUICK_EMOJIS = [
  { emoji: "😊", label: "Bien" },
  { emoji: "😢", label: "Triste" },
  { emoji: "😠", label: "Enojado" },
  { emoji: "😨", label: "Ansioso" },
  { emoji: "😐", label: "Normal" },
  { emoji: "🥳", label: "Genial" },
];

export default function CheckInPage() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    checkIn: CheckIn;
    recommendations: Recommendation[];
  } | null>(null);
  const router = useRouter();

  async function handleSubmit(source: "text" | "voice" = "text") {
    if (!text.trim()) return;
    setLoading(true);

    try {
      // Create check-in
      const checkInRes = await fetch("/api/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.trim(), source }),
      });
      const checkInData = await checkInRes.json();

      // Get recommendations based on emotion
      const recsRes = await fetch(
        `/api/recommendations?emotion=${checkInData.checkIn.emotion}`
      );
      const recsData = await recsRes.json();

      setResult({
        checkIn: checkInData.checkIn,
        recommendations: recsData.recommendations,
      });
    } catch {
      // handle error silently
    } finally {
      setLoading(false);
    }
  }

  function handleVoiceTranscript(transcript: string) {
    setText(transcript);
  }

  function handleEmojiClick(emoji: string, label: string) {
    setText((prev) => (prev ? `${prev} ${emoji} Me siento ${label.toLowerCase()}` : `${emoji} Me siento ${label.toLowerCase()}`));
  }

  if (result) {
    return (
      <div className="space-y-6">
        {/* Result */}
        <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-gray-800">
          <div className="text-center">
            <span className="text-6xl">{result.checkIn.emoji}</span>
            <h2 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">
              Estado registrado
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Emoción detectada:{" "}
              <span className="font-medium capitalize">
                {emotionToSpanish(result.checkIn.emotion)}
              </span>
            </p>
            <div className="mt-3 inline-flex items-center rounded-full bg-violet-50 px-3 py-1 text-xs font-medium text-violet-600 dark:bg-violet-900/30 dark:text-violet-400">
              Confianza: {Math.round(result.checkIn.emotion_score * 100)}%
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50">
            <p className="text-sm text-gray-600 italic dark:text-gray-300">
              &quot;{result.checkIn.text}&quot;
            </p>
          </div>
        </div>

        {/* Recommendations */}
        {result.recommendations.length > 0 && (
          <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-gray-800">
            <div className="mb-4 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-500" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Actividades recomendadas
              </h3>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {result.recommendations.map((rec) => (
                <button
                  key={rec.id}
                  onClick={() =>
                    router.push(`/dashboard/recommendations?selected=${rec.id}`)
                  }
                  className="flex items-start gap-3 rounded-xl border border-gray-100 p-4 text-left transition-all hover:border-violet-200 hover:bg-violet-50/50 dark:border-gray-700 dark:hover:border-violet-800 dark:hover:bg-violet-950/30"
                >
                  <span className="text-2xl">{rec.icon}</span>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {rec.title}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                      {rec.duration_minutes} min
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={() => {
            setResult(null);
            setText("");
          }}
          className="w-full rounded-xl border border-gray-200 py-3 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          Hacer otro check-in
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Check-in emocional
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          ¿Cómo te sientes en este momento? Escríbelo o dilo con tu voz.
        </p>
      </div>

      {/* Emoji quick-select */}
      <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-gray-800">
        <p className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">
          Selección rápida
        </p>
        <div className="flex flex-wrap gap-3">
          {QUICK_EMOJIS.map(({ emoji, label }) => (
            <button
              key={emoji}
              onClick={() => handleEmojiClick(emoji, label)}
              className="flex flex-col items-center gap-1 rounded-xl border border-gray-100 px-4 py-3 transition-all hover:border-violet-300 hover:bg-violet-50 dark:border-gray-700 dark:hover:border-violet-700 dark:hover:bg-violet-950/30"
            >
              <span className="text-2xl">{emoji}</span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Text + Voice input */}
      <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-gray-800">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Cuéntame más
          </p>
          <VoiceInput
            onTranscript={handleVoiceTranscript}
            disabled={loading}
          />
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Hoy me siento..."
          rows={4}
          className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm transition-colors placeholder:text-gray-400 focus:border-violet-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-100 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-violet-500 dark:focus:ring-violet-900"
        />

        <button
          onClick={() => handleSubmit(text ? "text" : "voice")}
          disabled={!text.trim() || loading}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-rose-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition-all hover:shadow-xl disabled:opacity-50 dark:shadow-violet-900/30"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Analizando...
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Enviar check-in
            </>
          )}
        </button>
      </div>
    </div>
  );
}

function emotionToSpanish(emotion: EmotionLabel): string {
  const map: Record<EmotionLabel, string> = {
    joy: "alegría",
    sadness: "tristeza",
    anger: "enojo",
    fear: "miedo",
    surprise: "sorpresa",
    disgust: "disgusto",
    neutral: "neutral",
  };
  return map[emotion] ?? emotion;
}
