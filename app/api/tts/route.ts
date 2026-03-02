import { NextResponse } from "next/server";
import {
  requireAuth,
  apiError,
  safeHandler,
  parseBody,
} from "@/lib/api-helpers";
import { validateTTSText, sanitiseAndTrim, MAX_TTS_TEXT } from "@/lib/validations";

/** Whitelist of allowed ElevenLabs voice IDs to prevent injection. */
const ALLOWED_VOICE_IDS = new Set([
  "21m00Tcm4TlvDq8ikWAM", // Rachel
  "EXAVITQu4vr4xnSDxMaL", // Bella
  "ErXwobaYiN019PkySvjV", // Antoni
  "MF3mGyEYCl7XYWbV9V6O", // Elli
  "TxGEqnHWrfWFTfGW9XjX", // Josh
  "VR6AewLTigWG4xSOukaG", // Arnold
  "pNInz6obpgDQGcFmaJgB", // Adam
  "yoZ06aMxZJJ28mfd3POQ", // Sam
]);
const DEFAULT_VOICE_ID = "21m00Tcm4TlvDq8ikWAM";

export async function POST(request: Request) {
  return safeHandler(async () => {
    const auth = await requireAuth();
    if (auth.error) return auth.error;

    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) {
      return apiError("Servicio de voz no disponible", 503);
    }

    const body = await parseBody<{ text?: string; voice_id?: string }>(request);
    if (!body) return apiError("Cuerpo de solicitud no válido", 400);

    const tv = validateTTSText(body.text);
    if (!tv.valid) return apiError(tv.error!, 400);

    const sanitisedText = sanitiseAndTrim(body.text as string, MAX_TTS_TEXT);

    // Validate voice_id against whitelist to prevent URL injection
    const voiceId =
      body.voice_id && ALLOWED_VOICE_IDS.has(body.voice_id)
        ? body.voice_id
        : DEFAULT_VOICE_ID;

    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: sanitisedText,
          model_id: "eleven_multilingual_v2",
          voice_settings: { stability: 0.5, similarity_boost: 0.75 },
        }),
      }
    );

    if (!response.ok) {
      console.error("ElevenLabs TTS error:", response.status);
      return apiError("Error al generar audio", 502);
    }

    const audioBuffer = await response.arrayBuffer();
    return new NextResponse(audioBuffer, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": audioBuffer.byteLength.toString(),
        "Cache-Control": "private, max-age=3600",
      },
    });
  });
}
