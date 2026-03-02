"use client";

import { useEffect, useState } from "react";
import { Users, TrendingUp, Clock } from "lucide-react";

interface PatientData {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  created_at: string;
  recent_check_ins: {
    emotion: string;
    emotion_score: number;
    created_at: string;
  }[];
}

const EMOTION_EMOJI: Record<string, string> = {
  joy: "😊",
  sadness: "😢",
  anger: "😠",
  fear: "😨",
  surprise: "😲",
  disgust: "🤢",
  neutral: "😐",
};

export default function PatientsPage() {
  const [patients, setPatients] = useState<PatientData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPatients() {
      try {
        const res = await fetch("/api/admin/patients");
        const data = await res.json();
        setPatients(data.patients ?? []);
      } catch {
        // handle
      } finally {
        setLoading(false);
      }
    }
    loadPatients();
  }, []);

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
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Pacientes
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {patients.length} pacientes registrados
        </p>
      </div>

      {patients.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl bg-white py-16 dark:bg-gray-800">
          <Users className="mb-4 h-12 w-12 text-gray-300 dark:text-gray-600" />
          <p className="text-sm text-gray-500 dark:text-gray-400">
            No hay pacientes registrados aún
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {patients.map((patient) => {
            const lastCheckIn = patient.recent_check_ins[0];
            return (
              <div
                key={patient.id}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-400 to-rose-400 text-lg font-bold text-white">
                    {patient.full_name?.charAt(0)?.toUpperCase() ?? "P"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                      {patient.full_name}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {patient.email}
                    </p>

                    {/* Recent emotions */}
                    {patient.recent_check_ins.length > 0 && (
                      <div className="mt-3 flex items-center gap-2">
                        <span className="text-xs text-gray-400">Recientes:</span>
                        <div className="flex gap-1">
                          {patient.recent_check_ins.slice(0, 5).map((c, i) => (
                            <span key={i} className="text-lg" title={c.emotion}>
                              {EMOTION_EMOJI[c.emotion] ?? "😐"}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    {lastCheckIn ? (
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <Clock className="h-3 w-3" />
                        {new Date(lastCheckIn.created_at).toLocaleDateString(
                          "es-MX",
                          { day: "numeric", month: "short" }
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400">Sin check-ins</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
