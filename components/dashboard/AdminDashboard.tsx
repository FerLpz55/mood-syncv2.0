"use client";

import { useEffect, useState } from "react";
import { Users, MessageSquare, TrendingUp, Activity } from "lucide-react";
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

interface AdminStats {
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

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await fetch("/api/admin/stats?days=7");
        const data = await res.json();
        setStats(data.stats);
      } catch {
        // handle silently
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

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
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Panel de Administración
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Resumen de los últimos 7 días
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<Users className="h-5 w-5" />}
          label="Pacientes"
          value={stats?.totalPatients ?? 0}
          color="bg-violet-100 text-violet-600 dark:bg-violet-900/30 dark:text-violet-400"
        />
        <StatCard
          icon={<MessageSquare className="h-5 w-5" />}
          label="Check-ins totales"
          value={stats?.totalCheckIns ?? 0}
          color="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
        />
        <StatCard
          icon={<Activity className="h-5 w-5" />}
          label="Check-ins (7 días)"
          value={stats?.recentCheckIns ?? 0}
          color="bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400"
        />
        <StatCard
          icon={<TrendingUp className="h-5 w-5" />}
          label="Emociones distintas"
          value={Object.keys(stats?.emotionDistribution ?? {}).length}
          color="bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Daily Activity */}
        <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-gray-800">
          <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">
            Actividad diaria
          </h3>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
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

        {/* Emotion Distribution */}
        <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-gray-800">
          <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">
            Distribución emocional
          </h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={90}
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

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-800">
      <div className="flex items-center gap-3">
        <div className={`rounded-xl p-2.5 ${color}`}>{icon}</div>
        <div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {value}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
        </div>
      </div>
    </div>
  );
}
