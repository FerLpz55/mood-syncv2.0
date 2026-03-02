import { createClient } from "@/lib/supabase/server";
import {
  requireAuth,
  apiSuccess,
  apiError,
  safeHandler,
  parseBody,
} from "@/lib/api-helpers";
import {
  sanitiseAndTrim,
  validateName,
  validateTheme,
  MAX_NAME_LENGTH,
} from "@/lib/validations";

/** Columns exposed to the client (never leak raw `select *`). */
const PROFILE_COLUMNS =
  "id, email, full_name, avatar_url, role, theme, created_at, updated_at";

export async function GET() {
  return safeHandler(async () => {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const supabase = await createClient();
    const { data: profile, error } = await supabase
      .from("profiles")
      .select(PROFILE_COLUMNS)
      .eq("id", auth.user.userId)
      .single();

    if (error || !profile) {
      return apiError("Perfil no encontrado", 404);
    }

    return apiSuccess({ profile });
  });
}

export async function PATCH(request: Request) {
  return safeHandler(async () => {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const body = await parseBody<Record<string, unknown>>(request);
    if (!body) return apiError("Cuerpo de solicitud no válido", 400);

    // Build safe updates — only whitelisted fields, validated individually
    const updates: Record<string, unknown> = {};

    if ("full_name" in body) {
      const v = validateName(body.full_name);
      if (!v.valid) return apiError(v.error!, 400);
      updates.full_name = sanitiseAndTrim(body.full_name as string, MAX_NAME_LENGTH);
    }

    if ("theme" in body) {
      const v = validateTheme(body.theme);
      if (!v.valid) return apiError(v.error!, 400);
      updates.theme = body.theme;
    }

    if ("avatar_url" in body) {
      const url = body.avatar_url;
      if (url !== null && url !== "") {
        if (typeof url !== "string" || !url.startsWith("https://")) {
          return apiError("URL de avatar no válida (se requiere HTTPS)", 400);
        }
        if (url.length > 500) return apiError("URL de avatar demasiado larga", 400);
        updates.avatar_url = url;
      } else {
        updates.avatar_url = null;
      }
    }

    if (Object.keys(updates).length === 0) {
      return apiError("No hay campos para actualizar", 400);
    }

    updates.updated_at = new Date().toISOString();

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", auth.user.userId)
      .select(PROFILE_COLUMNS)
      .single();

    if (error) {
      return apiError("No se pudo actualizar el perfil", 500);
    }

    return apiSuccess({ profile: data });
  });
}
