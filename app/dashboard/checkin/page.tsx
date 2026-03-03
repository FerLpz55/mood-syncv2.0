"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Send, Mic, MicOff, Sparkles, RotateCcw } from "lucide-react";
import type { CheckIn, EmotionLabel, Recommendation } from "@/types";

const EMOTION_LABELS: Record<EmotionLabel, string> = {
  joy: "Alegría",
  sadness: "Tristeza",
  anger: "Enojo",
  fear: "Miedo",
  surprise: "Sorpresa",
  disgust: "Disgusto",
  neutral: "Neutral",
};

const CONVERSATION_FLOW = [
  "¡Hola! Me alegra verte por aquí. ¿Cómo te sientes en este momento?",
  "Entiendo. ¿Hay algo en particular que te haya hecho sentir así hoy?",
  "Gracias por compartirlo. Voy a analizar lo que me has dicho para entenderte mejor.",
];

/* eslint-disable @typescript-eslint/no-explicit-any */

export default function CheckInPage() {
  const [phase, setPhase] = useState<"chat" | "analyzing" | "result">("chat");
  const [conversationStep, setConversationStep] = useState(0);
  const [userMessages, setUserMessages] = useState<string[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [orbScale, setOrbScale] = useState(1);
  const [orbPulse, setOrbPulse] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [inputText, setInputText] = useState("");
  const [result, setResult] = useState<{
    checkIn: CheckIn;
    recommendations: Recommendation[];
  } | null>(null);
  const recognitionRef = useRef<any>(null);
  const router = useRouter();
  const conversationStepRef = useRef(conversationStep);
  conversationStepRef.current = conversationStep;

  // Setup speech recognition
  useEffect(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SR) {
      const recognition = new SR();
      recognition.lang = "es-MX";
      recognition.interimResults = false;
      recognition.continuous = false;

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        handleUserInput(transcript);
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
    }
  }, []);

  // Speak the assistant's message via TTS
  const speakAssistant = useCallback(async (text: string) => {
    setIsSpeaking(true);
    setOrbPulse(true);
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        try {
          const ctx = new AudioContext();
          const source = ctx.createMediaElementSource(audio);
          const analyser = ctx.createAnalyser();
          source.connect(analyser);
          analyser.connect(ctx.destination);
          analyser.fftSize = 256;
          const dataArray = new Uint8Array(analyser.frequencyBinCount);

          function animateOrb() {
            analyser.getByteFrequencyData(dataArray);
            const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
            setOrbScale(1 + (avg / 256) * 0.3);
            if (!audio.paused) requestAnimationFrame(animateOrb);
          }

          audio.onplay = () => animateOrb();
          audio.onended = () => {
            setIsSpeaking(false);
            setOrbPulse(false);
            setOrbScale(1);
            ctx.close();
          };
        } catch {
          audio.onended = () => {
            setIsSpeaking(false);
            setOrbPulse(false);
            setOrbScale(1);
          };
        }
        await audio.play();
      } else {
        setIsSpeaking(false);
        setOrbPulse(false);
      }
    } catch {
      setIsSpeaking(false);
      setOrbPulse(false);
    }
  }, []);

  // Speak first message on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      speakAssistant(CONVERSATION_FLOW[0]);
    }, 1000);
    return () => clearTimeout(timer);
  }, [speakAssistant]);

  async function handleUserInput(text: string) {
    if (!text.trim()) return;

    const newMessages = [...userMessages, text];
    setUserMessages(newMessages);
    setInputText("");

    const nextStep = conversationStepRef.current + 1;

    if (nextStep < CONVERSATION_FLOW.length - 1) {
      setConversationStep(nextStep);
      setTimeout(() => speakAssistant(CONVERSATION_FLOW[nextStep]), 800);
    } else {
      setConversationStep(nextStep);
      speakAssistant(CONVERSATION_FLOW[CONVERSATION_FLOW.length - 1]);
      setPhase("analyzing");

      try {
        const fullText = newMessages.join(". ");
        const checkInRes = await fetch("/api/checkin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: fullText, source: "voice" }),
        });
        const checkInData = await checkInRes.json();

        const recsRes = await fetch(
          `/api/recommendations?emotion=${checkInData.checkIn.emotion}`
        );
        const recsData = await recsRes.json();

        setResult({
          checkIn: checkInData.checkIn,
          recommendations: recsData.recommendations,
        });
        setPhase("result");
      } catch {
        setPhase("chat");
      }
    }
  }

  function toggleListening() {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  }

  function reset() {
    setPhase("chat");
    setConversationStep(0);
    setUserMessages([]);
    setResult(null);
    setInputText("");
    setTimeout(() => speakAssistant(CONVERSATION_FLOW[0]), 500);
  }

  // Result view
  if (phase === "result" && result) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <span className="text-6xl">{result.checkIn.emoji}</span>
          <h2 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">
            Estado registrado
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Emoción detectada:{" "}
            <span className="font-medium">
              {EMOTION_LABELS[result.checkIn.emotion]}
            </span>{" "}
            — Confianza: {Math.round(result.checkIn.emotion_score * 100)}%
          </p>
        </div>

        <div className="rounded-2xl bg-white p-4 shadow-sm dark:bg-gray-800">
          <p className="text-sm italic text-gray-600 dark:text-gray-300">
            &quot;{result.checkIn.text}&quot;
          </p>
        </div>

        {result.recommendations.length > 0 && (
          <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-gray-800">
            <div className="mb-4 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-500" />
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Actividades recomendadas
              </h3>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {result.recommendations.map((rec) => (
                <button
                  key={rec.id}
                  onClick={() => router.push("/dashboard/recommendations")}
                  className="flex items-start gap-3 rounded-xl border border-gray-100 p-4 text-left transition-all hover:border-violet-200 dark:border-gray-700 dark:hover:border-violet-800"
                >
                  <span className="text-2xl">{rec.icon}</span>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {rec.title}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500">{rec.duration_minutes} min</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={reset}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300"
        >
          <RotateCcw className="h-4 w-4" />
          Hacer otro check-in
        </button>
      </div>
    );
  }

  // Chat view with orb
  return (
    <div className="flex flex-col items-center space-y-8 py-8">
      <div>
        <h1 className="text-center text-2xl font-bold text-gray-900 dark:text-white">
          Check-in Emocional
        </h1>
        <p className="mt-1 text-center text-sm text-gray-500 dark:text-gray-400">
          Habla conmigo. Estoy escuchando.
        </p>
      </div>

      {/* Celestial Orb */}
      <div className="relative flex items-center justify-center py-8">
        <div
          className="absolute h-56 w-56 rounded-full bg-gradient-to-br from-violet-400/20 to-rose-400/20 blur-xl transition-all duration-700"
          style={{ transform: `scale(${orbScale * 1.2})` }}
        />
        <div
          className="absolute h-44 w-44 rounded-full bg-gradient-to-br from-indigo-400/30 to-purple-400/30 blur-md transition-all duration-500"
          style={{ transform: `scale(${orbScale * 1.1})` }}
        />
        <div
          className={`relative flex h-36 w-36 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 via-indigo-500 to-purple-600 shadow-2xl shadow-violet-300 dark:shadow-violet-900/50 transition-all duration-300 ${
            orbPulse ? "" : "animate-pulse"
          }`}
          style={{ transform: `scale(${orbScale})` }}
        >
          <div className="absolute inset-2 rounded-full bg-gradient-to-tr from-white/20 via-transparent to-white/10" />
          <div className="text-center text-white">
            {isSpeaking ? (
              <div className="flex flex-col items-center gap-1">
                <div className="flex gap-1">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="h-4 w-1 rounded-full bg-white/80 animate-bounce"
                      style={{ animationDelay: `${i * 0.1}s` }}
                    />
                  ))}
                </div>
                <span className="text-xs opacity-80">Hablando...</span>
              </div>
            ) : isListening ? (
              <div className="flex flex-col items-center gap-1">
                <MicOff className="h-6 w-6 animate-pulse" />
                <span className="text-xs opacity-80">Escuchando...</span>
              </div>
            ) : phase === "analyzing" ? (
              <div className="flex flex-col items-center gap-1">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                <span className="text-xs opacity-80">Analizando...</span>
              </div>
            ) : (
              <span className="text-xs opacity-80">Listo</span>
            )}
          </div>
        </div>
      </div>

      {/* Current assistant message */}
      <div className="max-w-md text-center">
        <p className="text-lg font-medium text-gray-800 dark:text-gray-200">
          {CONVERSATION_FLOW[Math.min(conversationStep, CONVERSATION_FLOW.length - 1)]}
        </p>
      </div>

      {/* User messages so far */}
      {userMessages.length > 0 && (
        <div className="w-full max-w-md space-y-2">
          {userMessages.map((msg, i) => (
            <div key={i} className="flex justify-end">
              <div className="rounded-2xl bg-violet-500 px-4 py-2.5 text-sm text-white max-w-[80%]">
                {msg}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Input area */}
      {phase === "chat" && !isSpeaking && (
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2 rounded-2xl bg-white p-2 shadow-lg dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
            <button
              onClick={toggleListening}
              className={`flex h-12 w-12 items-center justify-center rounded-xl transition-all ${
                isListening
                  ? "bg-red-100 text-red-600 animate-pulse dark:bg-red-900/30"
                  : "bg-violet-100 text-violet-600 hover:bg-violet-200 dark:bg-violet-900/30"
              }`}
            >
              {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </button>
            <input
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleUserInput(inputText)}
              placeholder="Escribe o habla..."
              className="flex-1 bg-transparent px-2 text-sm text-gray-800 focus:outline-none dark:text-gray-200"
            />
            <button
              onClick={() => handleUserInput(inputText)}
              disabled={!inputText.trim()}
              className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-r from-violet-500 to-rose-500 text-white transition-all hover:shadow-lg disabled:opacity-50"
            >
              <Send className="h-5 w-5" />
            </button>
          </div>
          <p className="mt-2 text-center text-xs text-gray-400">
            Presiona el micrófono para hablar o escribe tu respuesta
          </p>
        </div>
      )}
    </div>
  );
}
