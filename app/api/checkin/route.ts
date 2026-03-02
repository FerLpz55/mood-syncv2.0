import { createClient } from "@/lib/supabase/server";
import { analyzeSentiment, getEmojiForEmotion } from "@/lib/services/sentiment";
import {
  requireAuth,
  apiSuccess,
  apiError,
  safeHandler,
  parseBody,
} from "@/lib/api-helpers";
import {
  validateCheckInText,
  validateSource,
  validateLimit,
  sanitiseAndTrim,
  isValidUUID,
  MAX_CHECKIN_TEXT,
} from "@/lib/validations";

export async function POST(request: Request) {
  return safeHandler(async () => {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const body = await parseBody<{ text?: string; source?: string }>(request);
    if (!body) return apiError("Cuerpo de solicitud no válido", 400);

    const tv = validateCheckInText(body.text);
    if (!tv.valid) return apiError(tv.error!, 400);

    const sv = validateSource(body.source);
    if (!sv.valid) return apiError(sv.error!, 400);

    const sanitisedText = sanitiseAndTrim(body.text as string, MAX_CHECKIN_TEXT);
    const source = (body.source as "text" | "voice") || "text";

    // Analyse sentiment
    const sentiment = await analyzeSentiment(sanitisedText);
    const emoji = getEmojiForEmotion(sentiment.label);

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("check_ins")
      .insert({
        user_id: auth.user.userId,
        text: sanitisedText,
        emotion: sentiment.label,
        emotion_score: sentiment.score,
        emoji,
        source,
      })
      .select()
      .single();

    if (error) {
      return apiError("No se pudo guardar el check-in", 500);
    }

    return apiSuccess({ checkIn: data, sentiment }, 201);
  });
}

export async function GET(request: Request) {
  return safeHandler(async () => {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);
    const limit = validateLimit(searchParams.get("limit"));
    const requestedUserId = searchParams.get("user_id");

    // Determine whose data to fetch
    let targetUserId = auth.user.userId;

    if (requestedUserId && requestedUserId !== auth.user.userId) {
      if (!isValidUUID(requestedUserId)) {
        return apiError("ID de usuario no válido", 400);
      }

      // Only admins may view other users' check-ins
      const supabase = await createClient();
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", auth.user.userId)
        .single();

      if (profile?.role !== "admin") {
        return apiError("No autorizado", 403);
      }

      targetUserId = requestedUserId;
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("check_ins")
      .select("id, user_id, text, emotion, emotion_score, emoji, source, created_at")
      .eq("user_id", targetUserId)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      return apiError("No se pudieron obtener los check-ins", 500);
    }

    return apiSuccess({ checkIns: data ?? [] });
  });
}
