"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { ArrowLeft, Play, Pause, Volume2 } from "lucide-react";
import Link from "next/link";

const MEDITATION_SCRIPT = [
  { text: "Busca una posición cómoda y cierra los ojos.", delay: 0, duration: 5000 },
  { text: "Respira profundamente. Inhala... y exhala.", delay: 5000, duration: 6000 },
  { text: "Deja ir cualquier pensamiento. Solo estás tú y este momento.", delay: 11000, duration: 7000 },
  { text: "Siente cómo tu cuerpo se relaja con cada respiración.", delay: 18000, duration: 6000 },
  { text: "Inhala tranquilidad... exhala tensión.", delay: 24000, duration: 5000 },
  { text: "Imagina un lugar que te dé paz. Puede ser cualquier lugar.", delay: 29000, duration: 7000 },
  { text: "Estás en ese lugar. Siente la calma que te rodea.", delay: 36000, duration: 6000 },
  { text: "Con cada respiración, te sientes más ligero.", delay: 42000, duration: 5000 },
  { text: "No hay prisa. No hay presión. Solo paz.", delay: 47000, duration: 6000 },
  { text: "Mereces este momento de calma.", delay: 53000, duration: 5000 },
  { text: "Cuando estés listo, abre los ojos lentamente.", delay: 58000, duration: 5000 },
  { text: "Has completado tu meditación. Bien hecho. 💜", delay: 63000, duration: 5000 },
];

export default function MeditationActivity() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentLineIndex, setCurrentLineIndex] = useState(-1);
  const [finished, setFinished] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const timersRef = useRef<NodeJS.Timeout[]>([]);

  const speakText = useCallback(async (text: string) => {
    setIsSpeaking(true);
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
        audio.onended = () => setIsSpeaking(false);
        await audio.play();
      } else {
        // TTS unavailable — continue with text-only mode
        setTimeout(() => setIsSpeaking(false), 3000);
      }
    } catch {
      // TTS failed — continue with text-only mode
      setTimeout(() => setIsSpeaking(false), 3000);
    }
  }, []);

  function startMeditation() {
    setIsPlaying(true);
    setFinished(false);
    setCurrentLineIndex(0);

    // Start background music
    if (audioRef.current) {
      audioRef.current.volume = 0.3;
      audioRef.current.play().catch(() => {});
    }

    // Schedule TTS for each line
    MEDITATION_SCRIPT.forEach((line, i) => {
      const timer = setTimeout(() => {
        setCurrentLineIndex(i);
        speakText(line.text);
      }, line.delay);
      timersRef.current.push(timer);
    });

    // Schedule end
    const totalDuration = MEDITATION_SCRIPT[MEDITATION_SCRIPT.length - 1].delay + MEDITATION_SCRIPT[MEDITATION_SCRIPT.length - 1].duration;
    const endTimer = setTimeout(() => {
      setIsPlaying(false);
      setFinished(true);
      audioRef.current?.pause();
    }, totalDuration);
    timersRef.current.push(endTimer);
  }

  function stopMeditation() {
    setIsPlaying(false);
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    audioRef.current?.pause();
    setCurrentLineIndex(-1);
  }

  useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout);
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard/recommendations"
          className="rounded-xl p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <ArrowLeft className="h-5 w-5 text-gray-500" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Meditación Guiada
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Cierra los ojos y déjate guiar por la voz
          </p>
        </div>
      </div>

      {/* Background music */}
      <audio ref={audioRef} src="/audio/meditation.mp3" loop preload="metadata" />

      {/* Meditation visual */}
      <div className="flex flex-col items-center rounded-2xl bg-gradient-to-br from-indigo-50 via-violet-50 to-purple-50 py-16 dark:from-indigo-950/30 dark:via-violet-950/30 dark:to-purple-950/30">
        {/* Animated orb */}
        <div className="relative mb-8">
          <div
            className={`h-32 w-32 rounded-full bg-gradient-to-br from-indigo-400 via-violet-400 to-purple-400 shadow-2xl shadow-violet-200 dark:shadow-violet-900/30 transition-all duration-[3000ms] ${
              isPlaying ? "animate-pulse scale-110" : "scale-100"
            }`}
          />
          {isSpeaking && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Volume2 className="h-8 w-8 text-white animate-pulse" />
            </div>
          )}
        </div>

        {/* Current instruction */}
        <div className="min-h-[60px] max-w-md px-6 text-center">
          {currentLineIndex >= 0 && isPlaying ? (
            <p className="text-lg font-medium text-gray-800 dark:text-gray-200 animate-fade-in">
              {MEDITATION_SCRIPT[currentLineIndex].text}
            </p>
          ) : finished ? (
            <p className="text-lg font-medium text-violet-700 dark:text-violet-300">
              Meditación completada. Namaste 🙏
            </p>
          ) : (
            <p className="text-gray-500 dark:text-gray-400">
              Encuentra un espacio tranquilo. La guía de voz te acompañará
              durante toda la sesión.
            </p>
          )}
        </div>

        {/* Progress dots */}
        {isPlaying && (
          <div className="mt-6 flex gap-1">
            {MEDITATION_SCRIPT.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 w-1.5 rounded-full transition-all ${
                  i <= currentLineIndex
                    ? "bg-violet-500"
                    : "bg-gray-300 dark:bg-gray-600"
                }`}
              />
            ))}
          </div>
        )}

        {/* Controls */}
        <div className="mt-8">
          {!isPlaying && !finished && (
            <button
              onClick={startMeditation}
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-500 px-8 py-3 text-sm font-bold text-white shadow-lg transition-all hover:shadow-xl"
            >
              <Play className="h-4 w-4" />
              Iniciar Meditación
            </button>
          )}
          {isPlaying && (
            <button
              onClick={stopMeditation}
              className="flex items-center gap-2 rounded-2xl bg-gray-200 px-6 py-3 text-sm font-medium text-gray-700 dark:bg-gray-700 dark:text-gray-300"
            >
              <Pause className="h-4 w-4" />
              Detener
            </button>
          )}
          {finished && (
            <button
              onClick={() => { setFinished(false); setCurrentLineIndex(-1); }}
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-500 px-8 py-3 text-sm font-bold text-white shadow-lg transition-all hover:shadow-xl"
            >
              <Play className="h-4 w-4" />
              Repetir Meditación
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
