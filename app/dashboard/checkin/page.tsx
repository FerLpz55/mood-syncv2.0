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

type ChatMessage = {
  role: "assistant" | "user";
  text: string;
};

export default function CheckInPage() {
  const [phase, setPhase] = useState<"chat" | "analyzing" | "result">("chat");
  const [conversationStep, setConversationStep] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", text: CONVERSATION_FLOW[0] },
  ]);
  const [userInputCount, setUserInputCount] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [inputText, setInputText] = useState("");
  const [result, setResult] = useState<{
    checkIn: CheckIn;
    recommendations: Recommendation[];
  } | null>(null);
  const recognitionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const conversationStepRef = useRef(conversationStep);
  conversationStepRef.current = conversationStep;

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, phase]);

  // Setup speech recognition
  useEffect(() => {
    const SR =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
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

  const handleUserInput = useCallback(
    async (text: string) => {
      if (!text.trim()) return;

      const newUserCount = userInputCount + 1;
      setUserInputCount(newUserCount);
      setInputText("");

      // Add user message
      setMessages((prev) => [...prev, { role: "user", text }]);

      const nextStep = conversationStepRef.current + 1;

      if (nextStep < CONVERSATION_FLOW.length - 1) {
        setConversationStep(nextStep);
        // Add assistant response after a short delay
        setTimeout(() => {
          setMessages((prev) => [
            ...prev,
            { role: "assistant", text: CONVERSATION_FLOW[nextStep] },
          ]);
        }, 800);
      } else {
        // Last step — analyze
        setConversationStep(nextStep);
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            text: CONVERSATION_FLOW[CONVERSATION_FLOW.length - 1],
          },
        ]);
        setPhase("analyzing");

        try {
          // Collect all user messages
          const allUserMessages = [
            ...messages.filter((m) => m.role === "user").map((m) => m.text),
            text,
          ];
          const fullText = allUserMessages.join(". ");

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
    },
    [messages, userInputCount]
  );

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
    setMessages([{ role: "assistant", text: CONVERSATION_FLOW[0] }]);
    setUserInputCount(0);
    setResult(null);
    setInputText("");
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
                    <p className="mt-0.5 text-xs text-gray-500">
                      {rec.duration_minutes} min
                    </p>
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

  // Chat bubble view
  return (
    <div className="flex h-[calc(100vh-10rem)] flex-col">
      {/* Header */}
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Check-in Emocional
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Cuéntame cómo te sientes hoy.
        </p>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto rounded-2xl bg-gray-50 p-4 dark:bg-gray-900/50">
        <div className="space-y-3">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {msg.role === "assistant" && (
                <div className="mr-2 mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-purple-600">
                  <Sparkles className="h-4 w-4 text-white" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-violet-500 text-white rounded-br-md"
                    : "bg-white text-gray-800 shadow-sm dark:bg-gray-800 dark:text-gray-200 rounded-bl-md"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {/* Analyzing indicator */}
          {phase === "analyzing" && (
            <div className="flex justify-start">
              <div className="mr-2 mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-purple-600">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <div className="rounded-2xl rounded-bl-md bg-white px-4 py-3 shadow-sm dark:bg-gray-800">
                <div className="flex items-center gap-1.5">
                  <div className="h-2 w-2 animate-bounce rounded-full bg-violet-400" />
                  <div
                    className="h-2 w-2 animate-bounce rounded-full bg-violet-400"
                    style={{ animationDelay: "0.15s" }}
                  />
                  <div
                    className="h-2 w-2 animate-bounce rounded-full bg-violet-400"
                    style={{ animationDelay: "0.3s" }}
                  />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input area */}
      {phase === "chat" && (
        <div className="mt-3">
          <div className="flex items-center gap-2 rounded-2xl border border-gray-200 bg-white p-2 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <button
              onClick={toggleListening}
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all ${
                isListening
                  ? "bg-red-100 text-red-600 animate-pulse dark:bg-red-900/30"
                  : "bg-violet-100 text-violet-600 hover:bg-violet-200 dark:bg-violet-900/30 dark:text-violet-400"
              }`}
              title={isListening ? "Detener" : "Hablar"}
            >
              {isListening ? (
                <MicOff className="h-5 w-5" />
              ) : (
                <Mic className="h-5 w-5" />
              )}
            </button>
            <input
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) =>
                e.key === "Enter" && handleUserInput(inputText)
              }
              placeholder={
                isListening ? "Escuchando..." : "Escribe o habla..."
              }
              className="min-w-0 flex-1 bg-transparent px-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none dark:text-gray-200"
            />
            <button
              onClick={() => handleUserInput(inputText)}
              disabled={!inputText.trim()}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-violet-500 to-rose-500 text-white transition-all hover:shadow-md disabled:opacity-40"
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
