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

export async function GET() {
  return safeHandler(async () => {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const pet = await getUserSharedPet(auth.user.userId);
    if (pet) {
      const happiness = await updatePetHappiness(pet.id);
      return apiSuccess({ pet: { ...pet, happiness_percent: happiness } });
    }
    return apiSuccess({ pet: null });
  });
}

export async function POST(request: Request) {
  return safeHandler(async () => {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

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
        const pet = await createSharedPet(auth.user.userId, sanitisedName);
        return apiSuccess({ pet }, 201);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Error al crear mascota";
        return apiError(msg, 500);
      }
    }

    if (action === "join") {
      const cv = validateInviteCode(invite_code);
      if (!cv.valid) return apiError(cv.error!, 400);

      try {
        const pet = await joinSharedPet(auth.user.userId, invite_code as string);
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

    const pet = await getUserSharedPet(auth.user.userId);
    if (!pet) return apiError("No tienes mascota", 404);

    // Increase happiness directly (each interaction +5, max 100)
    const newHappiness = Math.min(100, pet.happiness_percent + 5);
    const supabase = await createClient();
    const { error } = await supabase
      .from("shared_pets")
      .update({ happiness_percent: newHappiness })
      .eq("id", pet.id);

    if (error) return apiError("No se pudo actualizar la mascota", 500);

    return apiSuccess({ happiness_percent: newHappiness });
  });
}
