import { createClient } from "@/lib/supabase/server";
import {
  requireAdmin,
  apiSuccess,
  apiError,
  safeHandler,
} from "@/lib/api-helpers";

/** Explicit column selection – never leak extra profile data. */
const PATIENT_COLUMNS = "id, full_name, avatar_url, created_at" as const;

export async function GET() {
  return safeHandler(async () => {
    const admin = await requireAdmin();
    if (admin.error) return admin.error;

    const supabase = await createClient();

    // Fetch patients
    const { data: patients, error: pErr } = await supabase
      .from("profiles")
      .select(PATIENT_COLUMNS)
      .eq("role", "patient")
      .order("created_at", { ascending: false });

    if (pErr) {
      return apiError("No se pudieron obtener los pacientes", 500);
    }

    if (!patients || patients.length === 0) {
      return apiSuccess({ patients: [] });
    }

    // Batch fetch recent check-ins for ALL patients in one query (fixes N+1)
    const patientIds = patients.map((p) => p.id);
    const { data: allCheckIns } = await supabase
      .from("check_ins")
      .select("user_id, emotion, emotion_score, created_at")
      .in("user_id", patientIds)
      .order("created_at", { ascending: false });

    // Group check-ins by user_id and take the latest 7
    const checkInsByUser: Record<string, typeof allCheckIns> = {};
    for (const ci of allCheckIns ?? []) {
      const arr = (checkInsByUser[ci.user_id] ??= []);
      if (arr.length < 7) arr.push(ci);
    }

    const patientsWithData = patients.map((patient) => ({
      ...patient,
      recent_check_ins: checkInsByUser[patient.id] ?? [],
    }));

    return apiSuccess({ patients: patientsWithData });
  });
}
