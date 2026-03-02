"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { Bell, Check, Trash2 } from "lucide-react";
import { timeAgo } from "@/lib/utils";
import type { AppNotification } from "@/types";

const MOCK_NOTIFICATIONS: AppNotification[] = [
  {
    id: "n1",
    user_id: "",
    title: "¡Hora de tu check-in!",
    message: "Recuerda registrar cómo te sientes hoy. Tu bienestar importa.",
    read: false,
    type: "reminder",
    created_at: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: "n2",
    user_id: "",
    title: "Tu mascota te extraña",
    message: "No has completado actividades hoy. ¡Tu mascota se pondrá triste!",
    read: false,
    type: "pet",
    created_at: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: "n3",
    user_id: "",
    title: "Nueva recomendación",
    message: "Basado en tu estado reciente, te sugerimos una meditación guiada.",
    read: true,
    type: "recommendation",
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: "n4",
    user_id: "",
    title: "¡Gran progreso!",
    message: "Has completado 5 check-ins consecutivos. ¡Sigue así!",
    read: true,
    type: "system",
    created_at: new Date(Date.now() - 172800000).toISOString(),
  },
];

const TYPE_ICONS: Record<string, string> = {
  reminder: "⏰",
  crisis: "🚨",
  pet: "🐱",
  recommendation: "💡",
  system: "📢",
};

export default function NotificationsPage() {
  const [notifications, setNotifications] =
    useState<AppNotification[]>(MOCK_NOTIFICATIONS);

  function markAsRead(id: string) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }

  function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  function removeNotification(id: string) {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Notificaciones
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {unreadCount > 0
              ? `${unreadCount} sin leer`
              : "Todo al día"}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="flex items-center gap-1.5 rounded-lg bg-violet-100 px-3 py-2 text-xs font-medium text-violet-700 transition-colors hover:bg-violet-200 dark:bg-violet-900/30 dark:text-violet-400"
          >
            <Check className="h-3.5 w-3.5" />
            Marcar todas leídas
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl bg-white py-16 dark:bg-gray-800">
          <Bell className="mb-4 h-12 w-12 text-gray-300 dark:text-gray-600" />
          <p className="text-sm text-gray-500 dark:text-gray-400">
            No tienes notificaciones
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`group flex items-start gap-3 rounded-2xl border p-4 transition-all ${
                n.read
                  ? "border-gray-100 bg-white dark:border-gray-700 dark:bg-gray-800"
                  : "border-violet-100 bg-violet-50/50 dark:border-violet-900 dark:bg-violet-950/20"
              }`}
            >
              <span className="text-xl">{TYPE_ICONS[n.type] ?? "📢"}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3
                    className={`text-sm font-medium ${
                      n.read
                        ? "text-gray-700 dark:text-gray-300"
                        : "text-gray-900 dark:text-white"
                    }`}
                  >
                    {n.title}
                  </h3>
                  {!n.read && (
                    <span className="h-2 w-2 rounded-full bg-violet-500" />
                  )}
                </div>
                <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                  {n.message}
                </p>
                <p className="mt-1.5 text-xs text-gray-400">
                  {timeAgo(n.created_at)}
                </p>
              </div>
              <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                {!n.read && (
                  <button
                    onClick={() => markAsRead(n.id)}
                    className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700"
                    title="Marcar leída"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                )}
                <button
                  onClick={() => removeNotification(n.id)}
                  className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
                  title="Eliminar"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
