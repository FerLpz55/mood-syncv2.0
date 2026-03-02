import type { SentimentResult, EmotionLabel } from "@/types";

const HUGGINGFACE_API_URL =
  "https://api-inference.huggingface.co/models/j-hartmann/emotion-english-distilroberta-base";

const EMOTION_MAP: Record<string, EmotionLabel> = {
  joy: "joy",
  sadness: "sadness",
  anger: "anger",
  fear: "fear",
  surprise: "surprise",
  disgust: "disgust",
  neutral: "neutral",
};

const EMOTION_EMOJI: Record<EmotionLabel, string> = {
  joy: "😊",
  sadness: "😢",
  anger: "😠",
  fear: "😨",
  surprise: "😲",
  disgust: "🤢",
  neutral: "😐",
};

export async function analyzeSentiment(
  text: string
): Promise<SentimentResult> {
  const apiKey = process.env.HUGGINGFACE_API_KEY;
  if (!apiKey) {
    // Fallback: simple keyword-based analysis for development
    return fallbackAnalysis(text);
  }

  try {
    const response = await fetch(HUGGINGFACE_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ inputs: text }),
    });

    if (!response.ok) {
      console.error("HuggingFace API error:", response.status);
      return fallbackAnalysis(text);
    }

    const result = await response.json();

    // The API returns [[{label, score}, ...]] - take the top result
    if (Array.isArray(result) && Array.isArray(result[0])) {
      const top = result[0][0];
      const label = EMOTION_MAP[top.label.toLowerCase()] ?? "neutral";
      return { label, score: top.score };
    }

    return fallbackAnalysis(text);
  } catch (error) {
    console.error("Sentiment analysis error:", error);
    return fallbackAnalysis(text);
  }
}

export function getEmojiForEmotion(emotion: EmotionLabel): string {
  return EMOTION_EMOJI[emotion] ?? "😐";
}

// Simple keyword fallback when API key is not yet set
function fallbackAnalysis(text: string): SentimentResult {
  const lower = text.toLowerCase();

  const emotionKeywords: Record<EmotionLabel, string[]> = {
    joy: ["feliz", "contento", "alegre", "bien", "genial", "happy", "great", "good", "amazing", "wonderful", "love"],
    sadness: ["triste", "mal", "llorar", "deprimido", "solo", "sad", "cry", "depressed", "lonely", "unhappy", "down"],
    anger: ["enojado", "furioso", "molesto", "rabia", "angry", "furious", "mad", "frustrated", "annoyed", "hate"],
    fear: ["miedo", "asustado", "ansioso", "nervioso", "afraid", "scared", "anxious", "nervous", "worried", "panic"],
    surprise: ["sorprendido", "inesperado", "wow", "surprised", "shocked", "unexpected", "amazed"],
    disgust: ["asco", "repugnante", "disgusted", "gross", "awful", "terrible", "horrible"],
    neutral: ["normal", "regular", "ok", "okay", "fine", "neutral", "meh"],
  };

  let bestEmotion: EmotionLabel = "neutral";
  let bestScore = 0;

  for (const [emotion, keywords] of Object.entries(emotionKeywords)) {
    const matches = keywords.filter((kw) => lower.includes(kw)).length;
    const score = matches / keywords.length;
    if (score > bestScore) {
      bestScore = score;
      bestEmotion = emotion as EmotionLabel;
    }
  }

  return { label: bestEmotion, score: Math.min(bestScore * 3, 1.0) };
}
