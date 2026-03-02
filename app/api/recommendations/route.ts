import {
  getRecommendationsForEmotion,
  getAllRecommendations,
} from "@/lib/services/recommendations";
import type { EmotionLabel } from "@/types";
import {
  requireAuth,
  apiSuccess,
  apiError,
  safeHandler,
} from "@/lib/api-helpers";
import { validateEmotion } from "@/lib/validations";

export async function GET(request: Request) {
  return safeHandler(async () => {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);
    const emotion = searchParams.get("emotion");

    if (emotion) {
      const ev = validateEmotion(emotion);
      if (!ev.valid) return apiError(ev.error!, 400);

      const recs = getRecommendationsForEmotion(emotion as EmotionLabel);
      return apiSuccess({ recommendations: recs });
    }

    return apiSuccess({ recommendations: getAllRecommendations() });
  });
}
