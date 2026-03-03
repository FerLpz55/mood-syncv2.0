"use client";

import { useEffect, useState } from "react";
import {
  BarChart3,
  Calendar,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import type { CheckIn } from "@/types";

const EMOTION_LABELS_ES: Record<string, string> = {
  joy: "Alegría",
  sadness: "Tristeza",
  anger: "Enojo",
  fear: "Miedo",
  surprise: "Sorpresa",
  disgust: "Disgusto",
  neutral: "Neutral",
};

const EMOTION_VALUE: Record<string, number> = {
  joy: 5,
  surprise: 4,
  neutral: 3,
  fear: 2,
  sadness: 1.5,
  disgust: 1,
  anger: 0.5,
};

export default function HistoryPage() {
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(7);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch(`/api/checkin?limit=${days * 3}`);
        const data = await res.json();
        setCheckIns(data.checkIns ?? []);
      } catch {
        // handle
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [days]);

  const chartData = [...checkIns]
    .reverse()
    .map((c) => ({
      date: new Date(c.created_at).toLocaleDateString("es-MX", {
        weekday: "short",
        day: "numeric",
      }),
      score: EMOTION_VALUE[c.emotion] ?? 3,
      emotion: EMOTION_LABELS_ES[c.emotion] ?? c.emotion,
      emoji: c.emoji,
    }));

  // Emotion frequency
  const emotionFreq: Record<string, number> = {};
  checkIns.forEach((c) => {
    emotionFreq[c.emotion] = (emotionFreq[c.emotion] || 0) + 1;
  });
  const topEmotion = Object.entries(emotionFreq).sort(
    ([, a], [, b]) => b - a
  )[0];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Historial Emocional
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Visualiza cómo han cambiado tus emociones.
          </p>
        </div>
        <select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-white"
        >
          <option value={7} className="bg-white text-gray-900 dark:bg-gray-800 dark:text-white">7 días</option>
          <option value={14} className="bg-white text-gray-900 dark:bg-gray-800 dark:text-white">14 días</option>
          <option value={30} className="bg-white text-gray-900 dark:bg-gray-800 dark:text-white">30 días</option>
        </select>
      </div>

      {/* Stats summary */}
      {checkIns.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-800">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Total de check-ins
            </p>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
              {checkIns.length}
            </p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-800">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Emoción más frecuente
            </p>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
              {topEmotion
                ? EMOTION_LABELS_ES[topEmotion[0]] ?? topEmotion[0]
                : "—"}
            </p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-800">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Último check-in
            </p>
            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
              {checkIns[0]?.emoji ?? "—"}
            </p>
          </div>
        </div>
      )}

      {/* Mood Chart */}
      {chartData.length > 0 ? (
        <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-gray-800">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-white">
            <BarChart3 className="h-4 w-4 text-violet-500" />
            Tendencia emocional
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="gradientArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis
                domain={[0, 5]}
                tick={{ fontSize: 11 }}
                tickFormatter={(v) => {
                  const labels = ["", "Mal", "Bajo", "Normal", "Bien", "Super"];
                  return labels[v] ?? "";
                }}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload?.[0]) {
                    const d = payload[0].payload;
                    return (
                      <div className="rounded-lg bg-white px-3 py-2 shadow-lg dark:bg-gray-700">
                        <p className="text-xs font-medium">
                          {d.emoji} {d.emotion}
                        </p>
                        <p className="text-xs text-gray-500">{d.date}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="score"
                stroke="#8b5cf6"
                strokeWidth={2}
                fill="url(#gradientArea)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl bg-white py-16 dark:bg-gray-800">
          <Calendar className="mb-4 h-12 w-12 text-gray-300 dark:text-gray-600" />
          <p className="text-sm text-gray-500 dark:text-gray-400">
            No hay check-ins aún. ¡Haz tu primer registro!
          </p>
        </div>
      )}

      {/* Check-in list */}
      {checkIns.length > 0 && (
        <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-gray-800">
          <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">
            Registros recientes
          </h3>
          <div className="space-y-3">
            {checkIns.slice(0, 10).map((c) => (
              <div
                key={c.id}
                className="flex items-start gap-3 rounded-xl bg-gray-50 p-3 dark:bg-gray-700/50"
              >
                <span className="text-2xl">{c.emoji}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    {c.text.length > 100
                      ? `${c.text.substring(0, 100)}...`
                      : c.text}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-xs capitalize text-gray-400">
                      {EMOTION_LABELS_ES[c.emotion] ?? c.emotion}
                    </span>
                    <span className="text-xs text-gray-300">•</span>
                    <span className="text-xs text-gray-400">
                      {new Date(c.created_at).toLocaleDateString("es-MX", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <span className="text-xs text-gray-300">•</span>
                    <span className="text-xs text-gray-400">
                      {c.source === "voice" ? "🎤 Voz" : "⌨️ Texto"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
