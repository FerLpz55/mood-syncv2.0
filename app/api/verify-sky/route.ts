import {
  requireAuth,
  apiSuccess,
  apiError,
  safeHandler,
} from "@/lib/api-helpers";
import { validateImageFile } from "@/lib/validations";

/**
 * Verify if an uploaded image contains a sky.
 * Uses HuggingFace image classification.
 */
export async function POST(request: Request) {
  return safeHandler(async () => {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const apiKey = process.env.HUGGINGFACE_API_KEY;

    const formData = await request.formData();
    const image = formData.get("image") as File | null;

    const iv = validateImageFile(image);
    if (!iv.valid) return apiError(iv.error!, 400);

    const imageBuffer = await image!.arrayBuffer();

    if (!apiKey) {
      // Fallback: accept all images in development
      return apiSuccess({
        isSky: true,
        confidence: 0.9,
        label: "sky (dev mode)",
      });
    }

    const response = await fetch(
      "https://api-inference.huggingface.co/models/google/vit-base-patch16-224",
      {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}` },
        body: Buffer.from(imageBuffer),
      }
    );

    if (!response.ok) {
      return apiError("Error al clasificar imagen", 500);
    }

    const results: Array<{ label: string; score: number }> =
      await response.json();

    const skyTerms = [
      "sky",
      "cloud",
      "sunset",
      "sunrise",
      "blue sky",
      "horizon",
    ];
    const isSky = results.some(
      (r) =>
        skyTerms.some((term) => r.label.toLowerCase().includes(term)) &&
        r.score > 0.15
    );

    const topSkyResult = results.find((r) =>
      skyTerms.some((term) => r.label.toLowerCase().includes(term))
    );

    return apiSuccess({
      isSky,
      confidence: topSkyResult?.score ?? 0,
      label: topSkyResult?.label ?? results[0]?.label ?? "unknown",
    });
  });
}
