"use client";

import { useState, useEffect, useCallback } from "react";
import { ArrowLeft, Play, Pause, RotateCcw } from "lucide-react";
import Link from "next/link";

type Phase = "inhale" | "hold" | "exhale" | "idle";

const PHASES: { phase: Phase; duration: number; label: string }[] = [
  { phase: "inhale", duration: 4, label: "Inhala" },
  { phase: "hold", duration: 7, label: "Mantén" },
  { phase: "exhale", duration: 8, label: "Exhala" },
];

const TOTAL_CYCLES = 4;

export default function BreathingActivity() {
  const [isRunning, setIsRunning] = useState(false);
  const [currentPhase, setCurrentPhase] = useState<Phase>("idle");
  const [countdown, setCountdown] = useState(0);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [finished, setFinished] = useState(false);

  const phaseColors: Record<Phase, string> = {
    inhale: "from-violet-400 to-blue-500",
    hold: "from-amber-400 to-orange-500",
    exhale: "from-teal-400 to-emerald-500",
    idle: "from-gray-300 to-gray-400 dark:from-gray-600 dark:to-gray-700",
  };

  const ballSizes: Record<Phase, string> = {
    inhale: "scale-125",
    hold: "scale-125",
    exhale: "scale-75",
    idle: "scale-100",
  };

  const reset = useCallback(() => {
    setIsRunning(false);
    setCurrentPhase("idle");
    setCountdown(0);
    setPhaseIndex(0);
    setCycle(0);
    setFinished(false);
  }, []);

  const start = useCallback(() => {
    setIsRunning(true);
    setFinished(false);
    setCycle(0);
    setPhaseIndex(0);
    setCurrentPhase(PHASES[0].phase);
    setCountdown(PHASES[0].duration);
  }, []);

  useEffect(() => {
    if (!isRunning) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev > 1) return prev - 1;

        // Move to next phase
        const nextPhaseIdx = phaseIndex + 1;
        if (nextPhaseIdx < PHASES.length) {
          setPhaseIndex(nextPhaseIdx);
          setCurrentPhase(PHASES[nextPhaseIdx].phase);
          return PHASES[nextPhaseIdx].duration;
        }

        // Cycle complete
        const nextCycle = cycle + 1;
        if (nextCycle >= TOTAL_CYCLES) {
          setIsRunning(false);
          setCurrentPhase("idle");
          setFinished(true);
          return 0;
        }

        setCycle(nextCycle);
        setPhaseIndex(0);
        setCurrentPhase(PHASES[0].phase);
        return PHASES[0].duration;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, phaseIndex, cycle]);

  const currentLabel =
    currentPhase === "idle"
      ? finished
        ? "¡Bien hecho! 🎉"
        : "Listo para empezar"
      : PHASES.find((p) => p.phase === currentPhase)?.label ?? "";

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
            Ejercicio de Respiración
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Técnica 4-7-8: Inhala, mantén, exhala
          </p>
        </div>
      </div>

      {/* Breathing Ball */}
      <div className="flex flex-col items-center rounded-2xl bg-white py-16 dark:bg-gray-800">
        <div className="relative flex items-center justify-center">
          {/* Outer glow */}
          <div
            className={`absolute h-48 w-48 rounded-full bg-gradient-to-br ${phaseColors[currentPhase]} opacity-20 blur-xl transition-all duration-[2000ms] ${ballSizes[currentPhase]}`}
          />
          {/* Main ball */}
          <div
            className={`relative flex h-40 w-40 items-center justify-center rounded-full bg-gradient-to-br ${phaseColors[currentPhase]} shadow-2xl transition-all duration-[2000ms] ease-in-out ${ballSizes[currentPhase]}`}
          >
            <div className="text-center text-white">
              {isRunning && (
                <p className="text-4xl font-bold">{countdown}</p>
              )}
              <p className="text-sm font-medium opacity-90">{currentLabel}</p>
            </div>
          </div>
        </div>

        {/* Cycle indicator */}
        {isRunning && (
          <div className="mt-8 flex items-center gap-2">
            {Array.from({ length: TOTAL_CYCLES }).map((_, i) => (
              <div
                key={i}
                className={`h-2.5 w-2.5 rounded-full transition-all ${
                  i < cycle
                    ? "bg-violet-500"
                    : i === cycle
                    ? "bg-violet-400 animate-pulse"
                    : "bg-gray-300 dark:bg-gray-600"
                }`}
              />
            ))}
            <span className="ml-2 text-xs text-gray-400">
              Ciclo {cycle + 1} / {TOTAL_CYCLES}
            </span>
          </div>
        )}

        {/* Phase indicator line */}
        {isRunning && (
          <div className="mt-6 flex gap-2">
            {PHASES.map((p, i) => (
              <div
                key={p.phase}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-all ${
                  i === phaseIndex
                    ? "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400"
                    : "text-gray-400"
                }`}
              >
                {p.label} ({p.duration}s)
              </div>
            ))}
          </div>
        )}

        {/* Controls */}
        <div className="mt-8 flex gap-3">
          {!isRunning && !finished && (
            <button
              onClick={start}
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-500 to-rose-500 px-8 py-3 text-sm font-bold text-white shadow-lg transition-all hover:shadow-xl"
            >
              <Play className="h-4 w-4" />
              Comenzar
            </button>
          )}
          {isRunning && (
            <button
              onClick={() => setIsRunning(false)}
              className="flex items-center gap-2 rounded-2xl bg-gray-200 px-6 py-3 text-sm font-medium text-gray-700 dark:bg-gray-700 dark:text-gray-300"
            >
              <Pause className="h-4 w-4" />
              Pausar
            </button>
          )}
          {(finished || (!isRunning && cycle > 0)) && (
            <button
              onClick={reset}
              className="flex items-center gap-2 rounded-2xl border border-gray-200 px-6 py-3 text-sm font-medium text-gray-600 dark:border-gray-600 dark:text-gray-400"
            >
              <RotateCcw className="h-4 w-4" />
              Reiniciar
            </button>
          )}
        </div>

        {finished && (
          <div className="mt-6 max-w-sm text-center">
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Has completado el ejercicio de respiración. Tu cuerpo y mente te
              lo agradecen. 💜
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
