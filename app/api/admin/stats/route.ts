import { createClient } from "@/lib/supabase/server";
import {
  requireAdmin,
  apiSuccess,
  apiError,
  safeHandler,
} from "@/lib/api-helpers";
import { validateDays } from "@/lib/validations";

export async function GET(request: Request) {
  return safeHandler(async () => {
    const admin = await requireAdmin();
    if (admin.error) return admin.error;

    const { searchParams } = new URL(request.url);
    const days = validateDays(searchParams.get("days"));
    const since = new Date();
    since.setDate(since.getDate() - days);

    const supabase = await createClient();

    // Parallel queries for efficiency
    const [checkInsResult, patientCountResult, totalCountResult] =
      await Promise.all([
        supabase
          .from("check_ins")
          .select("emotion, emotion_score, created_at, user_id")
          .gte("created_at", since.toISOString()),
        supabase
          .from("profiles")
          .select("id", { count: "exact", head: true })
          .eq("role", "patient"),
        supabase
          .from("check_ins")
          .select("id", { count: "exact", head: true }),
      ]);

    const checkIns = checkInsResult.data ?? [];

    // Emotion distribution
    const emotionCounts: Record<string, number> = {};
    for (const c of checkIns) {
      emotionCounts[c.emotion] = (emotionCounts[c.emotion] || 0) + 1;
    }

    // Daily check-in counts
    const dailyCounts: Record<string, number> = {};
    for (const c of checkIns) {
      const day = new Date(c.created_at).toISOString().split("T")[0];
      dailyCounts[day] = (dailyCounts[day] || 0) + 1;
    }

    return apiSuccess({
      stats: {
        totalPatients: patientCountResult.count ?? 0,
        totalCheckIns: totalCountResult.count ?? 0,
        recentCheckIns: checkIns.length,
        emotionDistribution: emotionCounts,
        dailyActivity: dailyCounts,
      },
    });
  });
}
