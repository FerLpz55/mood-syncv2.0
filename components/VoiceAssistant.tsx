"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Bot, X, Mic, MicOff, Volume2, VolumeX, Minimize2, Maximize2 } from "lucide-react";

interface Message {
  role: "assistant" | "user";
  text: string;
}

const GREETING = "¡Hola! Soy tu asistente de MoodSync. Puedo ayudarte a registrar cómo te sientes, sugerirte actividades, o simplemente acompañarte. ¿En qué puedo ayudarte?";

const QUICK_RESPONSES: Record<string, string> = {
  "me siento triste": "Lamento que te sientas así. Recuerda que es válido sentir tristeza. ¿Te gustaría intentar una actividad de respiración para relajarte, o prefieres hablar sobre lo que sientes?",
  "me siento bien": "¡Qué bueno saber eso! Me alegra que estés teniendo un buen momento. ¿Te gustaría registrar tu estado emocional con un check-in?",
  "me siento ansioso": "La ansiedad puede ser abrumadora, pero hay formas de manejarla. Te recomiendo intentar el ejercicio de respiración 4-7-8. ¿Quieres que te guíe?",
  "qué puedo hacer": "Puedes hacer un check-in emocional, probar actividades como respiración, meditación, dibujar, o escuchar música relajante. ¿Qué te llama la atención?",
  "ayuda": "Estoy aquí para ti. Si estás pasando por un momento de crisis, recuerda que el botón de crisis está disponible y puedes llamar al 911. Si quieres hablar, estoy escuchando.",
};

function getAssistantResponse(userText: string): string {
  const lower = userText.toLowerCase().trim();
  
  for (const [key, response] of Object.entries(QUICK_RESPONSES)) {
    if (lower.includes(key)) return response;
  }

  if (lower.includes("hola") || lower.includes("buenas") || lower.includes("hey")) {
    return "¡Hola! ¿Cómo te encuentras hoy? Estoy aquí para ayudarte.";
  }
  if (lower.includes("gracias")) {
    return "¡De nada! Siempre estaré aquí cuando me necesites. 💜";
  }
  if (lower.includes("respirar") || lower.includes("respiración")) {
    return "Ve a la sección de Actividades y prueba el ejercicio de respiración. Es una bolita que te va guiando para inhalar, mantener y exhalar. ¡Es muy relajante!";
  }
  if (lower.includes("música") || lower.includes("musica")) {
    return "En la sección de Actividades encontrarás un reproductor de música relajante. ¡Dale una oportunidad!";
  }
  if (lower.includes("dibujar") || lower.includes("pintar")) {
    return "¡Dibujar es una excelente forma de expresarte! Ve a Actividades y encontrarás un lienzo donde puedes crear lo que quieras.";
  }
  if (lower.includes("mascota")) {
    return "Tu mascota virtual está en la sección de Mascota. Su felicidad depende de tus check-ins y los de tu compañero. ¡Cuídala!";
  }

  return "Entiendo. Recuerda que puedes hacer un check-in para registrar cómo te sientes, o probar alguna actividad de bienestar. Estoy aquí para acompañarte. 💜";
}

export default function VoiceAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", text: GREETING },
  ]);
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [showIntro, setShowIntro] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SR) {
      const recognition = new SR();
      recognition.lang = "es-MX";
      recognition.interimResults = false;
      recognition.continuous = false;
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        handleSend(transcript);
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Hide intro after 8 seconds
  useEffect(() => {
    if (showIntro) {
      const t = setTimeout(() => setShowIntro(false), 8000);
      return () => clearTimeout(t);
    }
  }, [showIntro]);

  const speakText = useCallback(async (text: string) => {
    if (!ttsEnabled) return;
    setIsSpeaking(true);
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.substring(0, 300) }),
      });
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audioRef.current = audio;
        audio.onended = () => setIsSpeaking(false);
        audio.play().catch(() => setIsSpeaking(false));
      } else {
        setIsSpeaking(false);
      }
    } catch {
      setIsSpeaking(false);
    }
  }, [ttsEnabled]);

  function handleSend(text?: string) {
    const msg = text || input.trim();
    if (!msg) return;

    const userMsg: Message = { role: "user", text: msg };
    const response = getAssistantResponse(msg);
    const assistantMsg: Message = { role: "assistant", text: response };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInput("");
    speakText(response);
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

  function stopSpeaking() {
    audioRef.current?.pause();
    setIsSpeaking(false);
  }

  // Floating button when closed
  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-50 hidden lg:flex flex-col items-end gap-2">
        {/* Intro tooltip */}
        {showIntro && (
          <div className="animate-fade-in max-w-[240px] rounded-2xl bg-white p-4 shadow-xl dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              👋 ¡Soy tu asistente!
            </p>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Puedo ayudarte con tus emociones, recomendarte actividades y acompañarte.
            </p>
            <button
              onClick={() => setShowIntro(false)}
              className="mt-2 text-xs text-violet-500 hover:text-violet-600"
            >
              Entendido
            </button>
          </div>
        )}
        <button
          onClick={() => { setIsOpen(true); setShowIntro(false); }}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-rose-500 text-white shadow-xl shadow-violet-200 transition-all hover:scale-105 hover:shadow-2xl dark:shadow-violet-900/30"
        >
          <Bot className="h-6 w-6" />
        </button>
      </div>
    );
  }

  // Minimized
  if (isMinimized) {
    return (
      <div className="fixed bottom-6 right-6 z-50 hidden lg:flex items-center gap-2">
        <div className="flex items-center gap-2 rounded-full bg-white py-2 pl-4 pr-2 shadow-xl dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
          <Bot className="h-4 w-4 text-violet-500" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Asistente</span>
          {isSpeaking && <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" />}
          <button
            onClick={() => setIsMinimized(false)}
            className="ml-1 rounded-full p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <Maximize2 className="h-3.5 w-3.5 text-gray-500" />
          </button>
          <button
            onClick={() => { setIsOpen(false); setIsMinimized(false); }}
            className="rounded-full p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <X className="h-3.5 w-3.5 text-gray-500" />
          </button>
        </div>
      </div>
    );
  }

  // Full chat
  return (
    <div className="fixed bottom-6 right-6 z-50 hidden lg:flex w-[360px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-800 border border-gray-200 dark:border-gray-700 max-h-[500px]">
      {/* Header */}
      <div className="flex items-center justify-between bg-gradient-to-r from-violet-500 to-rose-500 px-4 py-3 text-white">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5" />
          <span className="text-sm font-semibold">Asistente MoodSync</span>
          {isSpeaking && <span className="h-2 w-2 animate-pulse rounded-full bg-white/80" />}
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setIsMinimized(true)} className="rounded-lg p-1.5 hover:bg-white/20">
            <Minimize2 className="h-4 w-4" />
          </button>
          <button onClick={() => setIsOpen(false)} className="rounded-lg p-1.5 hover:bg-white/20">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3" style={{ maxHeight: "320px" }}>
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                msg.role === "user"
                  ? "bg-violet-500 text-white"
                  : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200"
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 p-3 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <button
            onClick={toggleListening}
            className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
              isListening
                ? "bg-red-100 text-red-600 animate-pulse dark:bg-red-900/30"
                : "bg-gray-100 text-gray-500 hover:bg-violet-100 hover:text-violet-600 dark:bg-gray-700 dark:hover:bg-violet-900/30"
            }`}
          >
            {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Escribe algo..."
            className="flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:border-violet-400 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          />
          <button
            onClick={() => ttsEnabled ? stopSpeaking() : null}
            onDoubleClick={() => setTtsEnabled(!ttsEnabled)}
            className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
              ttsEnabled
                ? "bg-violet-100 text-violet-600 dark:bg-violet-900/30"
                : "bg-gray-100 text-gray-400 dark:bg-gray-700"
            }`}
            title={ttsEnabled ? "Voz activada (doble clic para desactivar)" : "Voz desactivada (doble clic para activar)"}
          >
            {ttsEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
