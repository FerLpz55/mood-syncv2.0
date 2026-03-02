"use client";

import { useEffect, useState } from "react";
import { useAppStore } from "@/lib/store";
import Link from "next/link";
import {
  MessageSquare,
  Lightbulb,
  PawPrint,
  TrendingUp,
  Sun,
} from "lucide-react";
import type { CheckIn } from "@/types";

const EMOTION_COLORS: Record<string, string> = {
  joy: "from-amber-400 to-orange-400",
  sadness: "from-blue-400 to-indigo-400",
  anger: "from-red-400 to-rose-500",
  fear: "from-purple-400 to-violet-500",
  surprise: "from-cyan-400 to-teal-400",
  disgust: "from-green-400 to-emerald-500",
  neutral: "from-gray-400 to-slate-500",
};

export default function PatientDashboard() {
  const profile = useAppStore((s) => s.profile);
  const [todayCheckIn, setTodayCheckIn] = useState<CheckIn | null>(null);
  const [recentCheckIns, setRecentCheckIns] = useState<CheckIn[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch("/api/checkin?limit=7");
        const data = await res.json();
        const checkIns = data.checkIns ?? [];
        setRecentCheckIns(checkIns);

        // Check if there's a check-in from today
        const today = new Date().toDateString();
        const todayEntry = checkIns.find(
          (c: CheckIn) => new Date(c.created_at).toDateString() === today
        );
        setTodayCheckIn(todayEntry ?? null);
      } catch {
        // silently handle
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const greeting = getGreeting();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {greeting}, {profile?.full_name?.split(" ")[0] ?? "amigo"} 👋
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {todayCheckIn
            ? `Tu estado de ánimo hoy: ${todayCheckIn.emoji} ${todayCheckIn.emotion}`
            : "¿Cómo te sientes hoy? Haz tu check-in diario."}
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <QuickAction
          href="/dashboard/checkin"
          icon={<MessageSquare className="h-6 w-6" />}
          title="Check-in"
          description="Registra tu estado de ánimo"
          color="from-violet-500 to-purple-600"
        />
        <QuickAction
          href="/dashboard/recommendations"
          icon={<Lightbulb className="h-6 w-6" />}
          title="Actividades"
          description="Recomendaciones para ti"
          color="from-amber-500 to-orange-600"
        />
        <QuickAction
          href="/dashboard/pet"
          icon={<PawPrint className="h-6 w-6" />}
          title="Mascota"
          description="Tu compañero compartido"
          color="from-pink-500 to-rose-600"
        />
        <QuickAction
          href="/dashboard/history"
          icon={<TrendingUp className="h-6 w-6" />}
          title="Historial"
          description="Visualiza tu progreso"
          color="from-teal-500 to-cyan-600"
        />
      </div>

      {/* Recent Mood */}
      {!loading && recentCheckIns.length > 0 && (
        <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-gray-800">
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
            Últimos estados de ánimo
          </h2>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {recentCheckIns.map((c) => (
              <div
                key={c.id}
                className="flex min-w-[80px] flex-col items-center gap-2 rounded-xl bg-gray-50 p-3 dark:bg-gray-700/50"
              >
                <span className="text-2xl">{c.emoji}</span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {new Date(c.created_at).toLocaleDateString("es-MX", {
                    weekday: "short",
                  })}
                </span>
                <div
                  className={`h-1.5 w-full rounded-full bg-gradient-to-r ${
                    EMOTION_COLORS[c.emotion] ?? "from-gray-400 to-gray-500"
                  }`}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No check-ins prompt */}
      {!loading && recentCheckIns.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl bg-white py-16 dark:bg-gray-800">
          <Sun className="mb-4 h-16 w-16 text-amber-400" />
          <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
            ¡Bienvenido a MoodSync!
          </h3>
          <p className="mb-6 max-w-sm text-center text-sm text-gray-500 dark:text-gray-400">
            Comienza registrando cómo te sientes hoy. Tu bienestar emocional
            importa.
          </p>
          <Link
            href="/dashboard/checkin"
            className="rounded-xl bg-gradient-to-r from-violet-500 to-rose-500 px-6 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:shadow-xl"
          >
            Hacer mi primer Check-in
          </Link>
        </div>
      )}
    </div>
  );
}

function QuickAction({
  href,
  icon,
  title,
  description,
  color,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm transition-all hover:shadow-md dark:bg-gray-800"
    >
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${color} text-white shadow-sm`}
      >
        {icon}
      </div>
      <div>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
          {title}
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {description}
        </p>
      </div>
    </Link>
  );
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Buenos días";
  if (h < 18) return "Buenas tardes";
  return "Buenas noches";
}
