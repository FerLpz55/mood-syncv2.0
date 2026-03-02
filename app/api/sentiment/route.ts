import { analyzeSentiment } from "@/lib/services/sentiment";
import {
  requireAuth,
  apiSuccess,
  apiError,
  safeHandler,
  parseBody,
} from "@/lib/api-helpers";
import {
  validateCheckInText,
  sanitiseAndTrim,
  MAX_CHECKIN_TEXT,
} from "@/lib/validations";

export async function POST(request: Request) {
  return safeHandler(async () => {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const body = await parseBody<{ text?: string }>(request);
    if (!body) return apiError("Cuerpo de solicitud no válido", 400);

    const tv = validateCheckInText(body.text);
    if (!tv.valid) return apiError(tv.error!, 400);

    const sanitised = sanitiseAndTrim(body.text as string, MAX_CHECKIN_TEXT);
    const result = await analyzeSentiment(sanitised);

    return apiSuccess({ sentiment: result });
  });
}
