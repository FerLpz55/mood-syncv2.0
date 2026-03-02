import { createClient } from "@/lib/supabase/server";
import {
  requireAuth,
  apiSuccess,
  apiError,
  safeHandler,
  parseBody,
} from "@/lib/api-helpers";
import { isValidUUID } from "@/lib/validations";

export async function POST(request: Request) {
  return safeHandler(async () => {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const body = await parseBody<{ recommendation_id?: string }>(request);
    if (!body) return apiError("Cuerpo de solicitud no válido", 400);

    if (!body.recommendation_id || typeof body.recommendation_id !== "string") {
      return apiError("ID de recomendación requerido", 400);
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("user_activities")
      .insert({
        user_id: auth.user.userId,
        recommendation_id: body.recommendation_id,
        completed: false,
      })
      .select("id, user_id, recommendation_id, completed, completed_at, photo_url, photo_verified, created_at")
      .single();

    if (error) {
      return apiError("No se pudo crear la actividad", 500);
    }

    return apiSuccess({ activity: data }, 201);
  });
}

export async function PATCH(request: Request) {
  return safeHandler(async () => {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const body = await parseBody<{
      activity_id?: string;
      completed?: boolean;
      photo_url?: string;
    }>(request);
    if (!body) return apiError("Cuerpo de solicitud no válido", 400);

    if (!body.activity_id || !isValidUUID(body.activity_id)) {
      return apiError("ID de actividad no válido", 400);
    }

    // Build updates — NEVER allow `photo_verified` from the client.
    // It must only be set server-side after verify-sky succeeds.
    const updates: Record<string, unknown> = {};
    if (typeof body.completed === "boolean") {
      updates.completed = body.completed;
      if (body.completed) updates.completed_at = new Date().toISOString();
    }
    if (body.photo_url && typeof body.photo_url === "string") {
      // Only accept HTTPS URLs up to 500 chars
      if (!body.photo_url.startsWith("https://") || body.photo_url.length > 500) {
        return apiError("URL de foto no válida", 400);
      }
      updates.photo_url = body.photo_url;
    }

    if (Object.keys(updates).length === 0) {
      return apiError("Sin cambios", 400);
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("user_activities")
      .update(updates)
      .eq("id", body.activity_id)
      .eq("user_id", auth.user.userId)
      .select("id, user_id, recommendation_id, completed, completed_at, photo_url, photo_verified, created_at")
      .single();

    if (error) {
      return apiError("No se pudo actualizar la actividad", 500);
    }

    return apiSuccess({ activity: data });
  });
}
