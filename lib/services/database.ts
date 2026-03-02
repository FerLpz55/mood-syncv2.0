import { createClient } from "@/lib/supabase/server";
import type { CheckIn } from "@/types";

export async function createCheckIn(
  checkIn: Omit<CheckIn, "id" | "created_at">
): Promise<CheckIn> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("check_ins")
    .insert(checkIn)
    .select()
    .single();

  if (error) throw error;
  return data as CheckIn;
}

export async function getUserCheckIns(
  userId: string,
  limit = 30
): Promise<CheckIn[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("check_ins")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data as CheckIn[]) ?? [];
}

export async function getTodayCheckIn(userId: string): Promise<CheckIn | null> {
  const supabase = await createClient();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const { data, error } = await supabase
    .from("check_ins")
    .select("*")
    .eq("user_id", userId)
    .gte("created_at", today.toISOString())
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data as CheckIn | null;
}

export async function getCheckInStats(userId: string, days = 7) {
  const supabase = await createClient();
  const since = new Date();
  since.setDate(since.getDate() - days);

  const { data, error } = await supabase
    .from("check_ins")
    .select("emotion, emotion_score, created_at")
    .eq("user_id", userId)
    .gte("created_at", since.toISOString())
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data ?? [];
}
