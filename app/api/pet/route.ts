import {
  createSharedPet,
  joinSharedPet,
  getUserSharedPet,
  updatePetHappiness,
} from "@/lib/services/shared-pet";
import {
  requireAuth,
  apiSuccess,
  apiError,
  safeHandler,
  parseBody,
} from "@/lib/api-helpers";
import {
  validatePetName,
  validateInviteCode,
  sanitiseAndTrim,
  MAX_PET_NAME_LENGTH,
} from "@/lib/validations";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/admin";

export async function GET() {
  return safeHandler(async () => {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const adminClient = createServiceClient();
    const pet = await getUserSharedPet(auth.user.userId, adminClient);
    if (pet) {
      const adminClient = createServiceClient();
      const happiness = await updatePetHappiness(pet.id, adminClient);
      return apiSuccess({ pet: { ...pet, happiness_percent: happiness } });
    }
    return apiSuccess({ pet: null });
  });
}

export async function POST(request: Request) {
  return safeHandler(async () => {
    const auth = await requireAuth();
    console.log("[pet.route] requireAuth result:", auth?.user?.userId ? `user=${auth.user.userId}` : auth);
    if (auth.error) return auth.error;

    // Debug: verify the Supabase server client sees the same authenticated user
    try {
      const supabaseDebug = await createClient();
      const serverUserRes = await supabaseDebug.auth.getUser();
      console.log("[pet.route] supabase.auth.getUser:", serverUserRes?.data?.user?.id ?? null);
    } catch (e) {
      console.log("[pet.route] supabase debug getUser failed:", e);
    }

    const body = await parseBody<{
      action?: string;
      name?: string;
      invite_code?: string;
    }>(request);
    if (!body) return apiError("Cuerpo de solicitud no válido", 400);

    const { action, name, invite_code } = body;

    if (action === "create") {
      const nv = validatePetName(name);
      if (!nv.valid) return apiError(nv.error!, 400);

      const sanitisedName = sanitiseAndTrim(name as string, MAX_PET_NAME_LENGTH);
      try {
        const adminClient = createServiceClient();
        const pet = await createSharedPet(auth.user.userId, sanitisedName, adminClient);
        return apiSuccess({ pet }, 201);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Error al crear mascota";
        console.error("[pet.route] createSharedPet error:", err);
        return apiError(msg, 500);
      }
    }

    if (action === "join") {
      const cv = validateInviteCode(invite_code);
      if (!cv.valid) return apiError(cv.error!, 400);

      try {
        const adminClient = createServiceClient();
        const pet = await joinSharedPet(auth.user.userId, invite_code as string, adminClient);
        return apiSuccess({ pet });
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Error al unirse";
        return apiError(msg, 400);
      }
    }

    return apiError("Acción no válida (create | join)", 400);
  });
}

/* ── PATCH – Pet interactions (feed, play, sing, care) ───────────────────── */
const VALID_INTERACTIONS = ["pet_feed", "pet_play", "pet_music", "pet_care"];

export async function PATCH(request: Request) {
  return safeHandler(async () => {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const body = await parseBody<{ action?: string }>(request);
    if (!body?.action || !VALID_INTERACTIONS.includes(body.action)) {
      return apiError("Interacción no válida", 400);
    }

    const supabase = await createClient();
    const pet = await getUserSharedPet(auth.user.userId, supabase);
    if (!pet) return apiError("No tienes mascota", 404);

    // Increase happiness directly (each interaction +5, max 100)
    const newHappiness = Math.min(100, pet.happiness_percent + 5);
    const adminClient = createServiceClient();
    const { error } = await adminClient
      .from("shared_pets")
      .update({ happiness_percent: newHappiness })
      .eq("id", pet.id);

    if (error) return apiError("No se pudo actualizar la mascota", 500);

    return apiSuccess({ happiness_percent: newHappiness });
  });
}
