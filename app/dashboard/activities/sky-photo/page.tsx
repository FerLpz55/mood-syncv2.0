"use client";

import { useState, useRef } from "react";
import { ArrowLeft, Camera, Upload, Loader2, CheckCircle, Sparkles } from "lucide-react";
import Link from "next/link";

const INSPIRATIONAL_QUOTES = [
  "Cada amanecer es una nueva oportunidad para empezar de nuevo. ☀️",
  "El cielo es ilimitado, igual que tu potencial. 🌈",
  "Después de la tormenta, siempre viene la calma. 🌤️",
  "Mira hacia arriba: hay belleza esperándote. ✨",
  "Hoy es un buen día para estar vivo. 💜",
  "Eres tan vasto e infinito como ese cielo. 🌅",
  "Cada nube que pasa te recuerda que todo es temporal. ☁️",
  "Respira. Mira el cielo. Sonríe. 😊",
];

export default function SkyPhotoActivity() {
  const [step, setStep] = useState<"intro" | "questions" | "photo" | "result">("intro");
  const [answers, setAnswers] = useState({ feeling: "", walkReady: "" });
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [verifyMessage, setVerifyMessage] = useState("");
  const [quote, setQuote] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleStartQuestions() {
    setStep("questions");
  }

  function handleQuestionsComplete() {
    setStep("photo");
  }

  async function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show preview
    const url = URL.createObjectURL(file);
    setPhotoUrl(url);
    setVerifying(true);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch("/api/verify-sky", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (data.isSky) {
        setVerified(true);
        setVerifyMessage(`¡Cielo verificado! (${data.label})`);
        const randomQuote = INSPIRATIONAL_QUOTES[Math.floor(Math.random() * INSPIRATIONAL_QUOTES.length)];
        setQuote(randomQuote);
        setStep("result");
      } else {
        setVerified(false);
        setVerifyMessage("No parece ser una foto del cielo. Intenta de nuevo.");
        setPhotoUrl(null);
      }
    } catch {
      setVerifyMessage("Error al verificar la imagen.");
      setPhotoUrl(null);
    } finally {
      setVerifying(false);
    }
  }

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
            Fotografía del Cielo
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Sal, mira hacia arriba y captura el momento
          </p>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handlePhoto}
        className="hidden"
      />

      {/* Step: Intro */}
      {step === "intro" && (
        <div className="flex flex-col items-center rounded-2xl bg-gradient-to-br from-sky-50 to-blue-50 py-16 dark:from-sky-950/30 dark:to-blue-950/30">
          <div className="mb-4 text-6xl">🌤️</div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Actividad: Foto del cielo
          </h2>
          <p className="mt-2 max-w-sm text-center text-sm text-gray-500 dark:text-gray-400">
            Te haremos unas preguntas rápidas antes de salir a caminar y
            fotografiar el cielo.
          </p>
          <button
            onClick={handleStartQuestions}
            className="mt-8 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-500 px-8 py-3 text-sm font-bold text-white shadow-lg transition-all hover:shadow-xl"
          >
            Comenzar
          </button>
        </div>
      )}

      {/* Step: Questions */}
      {step === "questions" && (
        <div className="rounded-2xl bg-white p-6 dark:bg-gray-800 space-y-6">
          <div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              ¿Cómo te sientes en este momento?
            </p>
            <div className="grid grid-cols-2 gap-2">
              {["Bien", "Triste", "Estresado/a", "Ansioso/a", "Neutral", "Enojado/a"].map((feel) => (
                <button
                  key={feel}
                  onClick={() => setAnswers((a) => ({ ...a, feeling: feel }))}
                  className={`rounded-xl border-2 px-4 py-2.5 text-sm transition-all ${
                    answers.feeling === feel
                      ? "border-sky-400 bg-sky-50 text-sky-700 dark:border-sky-600 dark:bg-sky-950/30 dark:text-sky-400"
                      : "border-gray-200 text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:text-gray-400"
                  }`}
                >
                  {feel}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              ¿Te gustaría salir a caminar un poco?
            </p>
            <div className="flex gap-3">
              {["Sí, me haría bien", "Prefiero quedarme", "Ya estoy afuera"].map((opt) => (
                <button
                  key={opt}
                  onClick={() => setAnswers((a) => ({ ...a, walkReady: opt }))}
                  className={`flex-1 rounded-xl border-2 px-3 py-2.5 text-sm transition-all ${
                    answers.walkReady === opt
                      ? "border-sky-400 bg-sky-50 text-sky-700 dark:border-sky-600 dark:bg-sky-950/30 dark:text-sky-400"
                      : "border-gray-200 text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:text-gray-400"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {answers.feeling && answers.walkReady && (
            <div className="rounded-xl bg-sky-50 p-4 dark:bg-sky-950/30">
              <p className="text-sm text-sky-700 dark:text-sky-300">
                {answers.feeling === "Triste" || answers.feeling === "Estresado/a"
                  ? "A veces un cambio de perspectiva es todo lo que necesitamos. Sal, mira el cielo y toma una foto. 🌈"
                  : answers.feeling === "Bien"
                  ? "¡Genial que te sientas bien! Captura ese buen momento fotografiando el cielo. ☀️"
                  : "Un momento de conexión con la naturaleza puede hacer maravillas. ¡Vamos! 🌤️"}
              </p>
            </div>
          )}

          <button
            onClick={handleQuestionsComplete}
            disabled={!answers.feeling || !answers.walkReady}
            className="w-full rounded-2xl bg-gradient-to-r from-sky-500 to-blue-500 px-8 py-3 text-sm font-bold text-white shadow-lg transition-all hover:shadow-xl disabled:opacity-50"
          >
            Tomar la foto
          </button>
        </div>
      )}

      {/* Step: Photo */}
      {step === "photo" && (
        <div className="flex flex-col items-center rounded-2xl bg-white py-12 dark:bg-gray-800">
          {photoUrl ? (
            <div className="relative mb-4 overflow-hidden rounded-2xl">
              <img
                src={photoUrl}
                alt="Foto del cielo"
                className="h-64 w-full object-cover"
              />
              {verifying && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                  <Loader2 className="h-8 w-8 animate-spin text-white" />
                </div>
              )}
            </div>
          ) : (
            <>
              <Camera className="mb-4 h-16 w-16 text-sky-300" />
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                ¡Es hora de la foto!
              </h2>
              <p className="mt-2 max-w-sm text-center text-sm text-gray-500 dark:text-gray-400">
                Mira hacia arriba y captura el cielo tal como está ahora.
              </p>
            </>
          )}

          {verifyMessage && !verified && (
            <p className="my-3 text-sm text-red-600 dark:text-red-400">
              {verifyMessage}
            </p>
          )}

          <div className="mt-4 flex gap-3">
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={verifying}
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-500 px-6 py-3 text-sm font-bold text-white shadow-lg transition-all hover:shadow-xl disabled:opacity-50"
            >
              <Camera className="h-4 w-4" />
              Tomar foto
            </button>
            <button
              onClick={() => {
                const input = document.createElement("input");
                input.type = "file";
                input.accept = "image/*";
                input.onchange = (e) => handlePhoto(e as any);
                input.click();
              }}
              disabled={verifying}
              className="flex items-center gap-2 rounded-2xl border border-gray-200 px-6 py-3 text-sm font-medium text-gray-600 dark:border-gray-600 dark:text-gray-400 disabled:opacity-50"
            >
              <Upload className="h-4 w-4" />
              Subir imagen
            </button>
          </div>
        </div>
      )}

      {/* Step: Result */}
      {step === "result" && verified && (
        <div className="flex flex-col items-center rounded-2xl bg-gradient-to-br from-sky-50 to-blue-50 py-12 dark:from-sky-950/30 dark:to-blue-950/30">
          {photoUrl && (
            <img
              src={photoUrl}
              alt="Cielo verificado"
              className="mb-6 h-48 w-48 rounded-2xl object-cover shadow-lg"
            />
          )}

          <div className="flex items-center gap-2 mb-4">
            <CheckCircle className="h-6 w-6 text-green-500" />
            <span className="text-sm font-medium text-green-700 dark:text-green-400">
              {verifyMessage}
            </span>
          </div>

          <div className="max-w-md rounded-2xl bg-white p-6 shadow-md dark:bg-gray-800">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-5 w-5 text-amber-500" />
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                Frase para ti
              </h3>
            </div>
            <p className="text-lg font-medium text-gray-800 dark:text-gray-200 leading-relaxed">
              {quote}
            </p>
          </div>

          <Link
            href="/dashboard/recommendations"
            className="mt-8 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-500 px-8 py-3 text-sm font-bold text-white shadow-lg transition-all hover:shadow-xl"
          >
            Terminar actividad ✓
          </Link>
        </div>
      )}
    </div>
  );
}
