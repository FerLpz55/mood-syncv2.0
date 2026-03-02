"use client";

import { useEffect, useState, useRef } from "react";
import { useSearchParams } from "next/navigation";
import {
  Clock,
  CheckCircle2,
  Camera,
  Loader2,
  Upload,
  Sparkles,
} from "lucide-react";
import type { Recommendation, ActivityCategory } from "@/types";

const CATEGORY_LABELS: Record<ActivityCategory, string> = {
  meditation: "Meditación",
  exercise: "Ejercicio",
  breathing: "Respiración",
  journaling: "Escritura",
  social: "Social",
  creative: "Creatividad",
  sky_photo: "Foto del cielo",
  other: "Otros",
};

export default function RecommendationsPage() {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [skyPhotoVerifying, setSkyPhotoVerifying] = useState(false);
  const [skyPhotoResult, setSkyPhotoResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const searchParams = useSearchParams();
  const selectedId = searchParams.get("selected");

  useEffect(() => {
    async function loadRecs() {
      try {
        const res = await fetch("/api/recommendations");
        const data = await res.json();
        setRecommendations(data.recommendations ?? []);
      } catch {
        // handle silently
      } finally {
        setLoading(false);
      }
    }
    loadRecs();
  }, []);

  function handleComplete(recId: string) {
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (next.has(recId)) next.delete(recId);
      else next.add(recId);
      return next;
    });
  }

  async function handleSkyPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setSkyPhotoVerifying(true);
    setSkyPhotoResult(null);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch("/api/verify-sky", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (data.isSky) {
        setSkyPhotoResult({
          success: true,
          message: `¡Cielo verificado! (${data.label}) - Actividad completada`,
        });
        setCompletedIds((prev) => new Set(prev).add("rec-7"));
      } else {
        setSkyPhotoResult({
          success: false,
          message: "No parece ser una foto del cielo. Intenta de nuevo.",
        });
      }
    } catch {
      setSkyPhotoResult({
        success: false,
        message: "Error al verificar la imagen.",
      });
    } finally {
      setSkyPhotoVerifying(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-amber-500" />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Actividades para ti
          </h1>
        </div>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Actividades sugeridas para mejorar tu bienestar emocional.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {recommendations.map((rec) => {
          const isCompleted = completedIds.has(rec.id);
          const isSelected = selectedId === rec.id;
          const isSkyPhoto = rec.category === "sky_photo";

          return (
            <div
              key={rec.id}
              className={`group rounded-2xl border p-5 transition-all ${
                isSelected
                  ? "border-violet-300 bg-violet-50 dark:border-violet-700 dark:bg-violet-950/30"
                  : isCompleted
                  ? "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/30"
                  : "border-gray-100 bg-white hover:border-violet-200 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-violet-800"
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="text-3xl">{rec.icon}</span>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                    {rec.title}
                  </h3>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    {rec.description}
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <span className="flex items-center gap-1 text-xs text-gray-400">
                      <Clock className="h-3.5 w-3.5" />
                      {rec.duration_minutes} min
                    </span>
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500 dark:bg-gray-700 dark:text-gray-400">
                      {CATEGORY_LABELS[rec.category]}
                    </span>
                  </div>

                  {/* Sky photo upload */}
                  {isSkyPhoto && (
                    <div className="mt-3">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handleSkyPhoto}
                        className="hidden"
                      />
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={skyPhotoVerifying || isCompleted}
                        className="flex items-center gap-2 rounded-lg bg-sky-100 px-3 py-1.5 text-xs font-medium text-sky-700 transition-colors hover:bg-sky-200 disabled:opacity-50 dark:bg-sky-900/30 dark:text-sky-400"
                      >
                        {skyPhotoVerifying ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            Verificando...
                          </>
                        ) : (
                          <>
                            <Camera className="h-3.5 w-3.5" />
                            Tomar foto del cielo
                          </>
                        )}
                      </button>
                      {skyPhotoResult && (
                        <p
                          className={`mt-2 text-xs ${
                            skyPhotoResult.success
                              ? "text-green-600 dark:text-green-400"
                              : "text-red-600 dark:text-red-400"
                          }`}
                        >
                          {skyPhotoResult.message}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Complete button */}
                  {!isSkyPhoto && (
                    <button
                      onClick={() => handleComplete(rec.id)}
                      className={`mt-3 flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                        isCompleted
                          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                          : "bg-gray-100 text-gray-600 hover:bg-violet-100 hover:text-violet-700 dark:bg-gray-700 dark:text-gray-300"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {isCompleted ? "Completada" : "Marcar completada"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
