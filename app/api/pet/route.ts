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
      const pet = await createSharedPet(auth.user.userId, sanitisedName);
      return apiSuccess({ pet }, 201);
    }

    if (action === "join") {
      const cv = validateInviteCode(invite_code);
      if (!cv.valid) return apiError(cv.error!, 400);

      const pet = await joinSharedPet(auth.user.userId, invite_code as string);
      return apiSuccess({ pet });
    }

    return apiError("Acción no válida (create | join)", 400);
  });
}
