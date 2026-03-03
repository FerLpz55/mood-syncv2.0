"use client";

import { useEffect, useState } from "react";
import { Users, Activity, TrendingUp } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface Stats {
  totalPatients: number;
  totalCheckIns: number;
  recentCheckIns: number;
  emotionDistribution: Record<string, number>;
  dailyActivity: Record<string, number>;
}

const EMOTION_COLORS: Record<string, string> = {
  joy: "#fbbf24",
  sadness: "#60a5fa",
  anger: "#f87171",
  fear: "#a78bfa",
  surprise: "#22d3ee",
  disgust: "#34d399",
  neutral: "#9ca3af",
};

const EMOTION_LABELS_ES: Record<string, string> = {
  joy: "Alegría",
  sadness: "Tristeza",
  anger: "Enojo",
  fear: "Miedo",
  surprise: "Sorpresa",
  disgust: "Disgusto",
  neutral: "Neutral",
};

export default function StatsPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(7);

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await fetch(`/api/admin/stats?days=${days}`);
        const data = await res.json();
        setStats(data.stats);
      } catch {
        // handle
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, [days]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />
      </div>
    );
  }

  const pieData = Object.entries(stats?.emotionDistribution ?? {}).map(
    ([name, value]) => ({
      name: EMOTION_LABELS_ES[name] ?? name,
      value,
      fill: EMOTION_COLORS[name] ?? "#9ca3af",
    })
  );

  const barData = Object.entries(stats?.dailyActivity ?? {})
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({
      date: new Date(date).toLocaleDateString("es-MX", {
        weekday: "short",
        day: "numeric",
      }),
      checkins: count,
    }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Estadísticas
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Análisis de la plataforma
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

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-800">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-violet-100 p-2.5 dark:bg-violet-900/30">
              <Users className="h-5 w-5 text-violet-600 dark:text-violet-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats?.totalPatients ?? 0}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Pacientes totales
              </p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-800">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-2.5 dark:bg-blue-900/30">
              <Activity className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats?.recentCheckIns ?? 0}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Check-ins recientes
              </p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-800">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-100 p-2.5 dark:bg-emerald-900/30">
              <TrendingUp className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats?.totalCheckIns ?? 0}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Check-ins totales
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-gray-800">
          <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">
            Actividad diaria
          </h3>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar
                  dataKey="checkins"
                  fill="#8b5cf6"
                  radius={[4, 4, 0, 0]}
                  name="Check-ins"
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="py-10 text-center text-sm text-gray-400">
              Sin datos aún
            </p>
          )}
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-gray-800">
          <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">
            Distribución emocional
          </h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                  label={({ name }) => name}
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="py-10 text-center text-sm text-gray-400">
              Sin datos aún
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
