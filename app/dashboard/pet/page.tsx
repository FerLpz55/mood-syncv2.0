"use client";

import { useEffect, useState, useCallback } from "react";
import {
  PawPrint,
  Copy,
  Check,
  Link2,
  Heart,
  AlertCircle,
  MessageCircle,
  Sparkles,
  Music,
  Utensils,
} from "lucide-react";
import type { SharedPet } from "@/types";

const PET_FACES: Record<string, string[]> = {
  happy: ["😸", "😻", "🥰", "😺"],
  neutral: ["🐱", "😼", "😽"],
  sad: ["😿", "🙀", "😾"],
};

function getRandomFace(mood: "happy" | "neutral" | "sad") {
  const faces = PET_FACES[mood];
  return faces[Math.floor(Math.random() * faces.length)];
}

export default function SharedPetPage() {
  const [pet, setPet] = useState<SharedPet | null>(null);
  const [loading, setLoading] = useState(true);
  const [petName, setPetName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"none" | "create" | "join">("none");
  const [petFace, setPetFace] = useState("🐱");
  const [interacting, setInteracting] = useState(false);
  const [bounce, setBounce] = useState(false);
  const [sparkle, setSparkle] = useState(false);

  const loadPet = useCallback(async () => {
    try {
      const res = await fetch("/api/pet", { credentials: "include" });
      const data = await res.json();
      setPet(data.pet);
      if (data.pet) {
        const h = data.pet.happiness_percent;
        const mood = h >= 70 ? "happy" : h >= 40 ? "neutral" : "sad";
        setPetFace(getRandomFace(mood));
      }
    } catch {
      // handle
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPet();
  }, [loadPet]);

  // Periodic face change to make pet "alive"
  useEffect(() => {
    if (!pet) return;
    const interval = setInterval(() => {
      const h = pet.happiness_percent;
      const mood = h >= 70 ? "happy" : h >= 40 ? "neutral" : "sad";
      setPetFace(getRandomFace(mood));
      setBounce(true);
      setTimeout(() => setBounce(false), 600);
    }, 4000);
    return () => clearInterval(interval);
  }, [pet]);

  async function handleInteract(action: string) {
    if (interacting) return;
    setInteracting(true);
    setSparkle(true);
    setBounce(true);

    // Visual feedback
    const happyFaces = ["😻", "🥰", "😸", "😽"];
    setPetFace(happyFaces[Math.floor(Math.random() * happyFaces.length)]);

    try {
      await fetch("/api/pet", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      // Reload pet to get updated happiness
      await loadPet();
    } catch {
      // handle
    } finally {
      setTimeout(() => {
        setInteracting(false);
        setSparkle(false);
        setBounce(false);
      }, 1000);
    }
  }

  async function handleCreate() {
    if (!petName.trim()) return;
    setCreating(true);
    setError("");
    try {
      const res = await fetch("/api/pet", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create", name: petName }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setPet(data.pet);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setCreating(false);
    }
  }

  async function handleJoin() {
    if (!inviteCode.trim()) return;
    setJoining(true);
    setError("");
    try {
      const res = await fetch("/api/pet", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "join", invite_code: inviteCode }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setPet(data.pet);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setJoining(false);
    }
  }

  function copyInviteCode() {
    if (!pet?.invite_code) return;
    navigator.clipboard.writeText(pet.invite_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />
      </div>
    );
  }

  // Has a pet already
  if (pet) {
    const happiness = pet.happiness_percent;
    const isLow = happiness < 30;

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Mascota Compartida
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Tu compañero virtual para el bienestar.
          </p>
        </div>

        {/* Pet Card */}
        <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-violet-500 via-purple-500 to-rose-500 p-1">
          <div className="rounded-[14px] bg-white p-6 dark:bg-gray-800">
            <div className="flex flex-col items-center text-center">
              {/* Animated pet face */}
              <div className="relative mb-4">
                {sparkle && (
                  <div className="absolute -inset-4 flex items-center justify-center">
                    <Sparkles className="absolute -top-2 -left-2 h-5 w-5 animate-ping text-amber-400" />
                    <Sparkles className="absolute -top-1 right-0 h-4 w-4 animate-ping text-rose-400 delay-75" />
                    <Sparkles className="absolute bottom-0 -left-1 h-3 w-3 animate-ping text-violet-400 delay-150" />
                  </div>
                )}
                <div
                  className={`text-8xl transition-transform duration-300 select-none ${
                    bounce ? "scale-125" : "scale-100"
                  }`}
                  style={{ filter: interacting ? "drop-shadow(0 0 20px rgba(168,85,247,0.4))" : "none" }}
                >
                  {petFace}
                </div>
              </div>

              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {pet.name}
              </h2>

              {/* Happiness bar */}
              <div className="mt-4 w-full max-w-xs">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500 dark:text-gray-400">Felicidad</span>
                  <span className="font-semibold text-violet-600 dark:text-violet-400">
                    {happiness}%
                  </span>
                </div>
                <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ease-out ${
                      happiness >= 70
                        ? "bg-gradient-to-r from-green-400 to-emerald-500"
                        : happiness >= 40
                        ? "bg-gradient-to-r from-amber-400 to-orange-500"
                        : "bg-gradient-to-r from-red-400 to-rose-500"
                    }`}
                    style={{ width: `${happiness}%` }}
                  />
                </div>
              </div>

              {/* Interactive actions */}
              <div className="mt-5 flex items-center gap-3">
                <button
                  onClick={() => handleInteract("pet_feed")}
                  disabled={interacting}
                  className="flex flex-col items-center gap-1 rounded-xl border border-gray-200 px-4 py-3 text-xs font-medium text-gray-600 transition-all hover:border-violet-300 hover:bg-violet-50 active:scale-95 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:border-violet-600 dark:hover:bg-violet-950/30"
                >
                  <Utensils className="h-5 w-5 text-amber-500" />
                  Alimentar
                </button>
                <button
                  onClick={() => handleInteract("pet_play")}
                  disabled={interacting}
                  className="flex flex-col items-center gap-1 rounded-xl border border-gray-200 px-4 py-3 text-xs font-medium text-gray-600 transition-all hover:border-violet-300 hover:bg-violet-50 active:scale-95 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:border-violet-600 dark:hover:bg-violet-950/30"
                >
                  <PawPrint className="h-5 w-5 text-violet-500" />
                  Jugar
                </button>
                <button
                  onClick={() => handleInteract("pet_music")}
                  disabled={interacting}
                  className="flex flex-col items-center gap-1 rounded-xl border border-gray-200 px-4 py-3 text-xs font-medium text-gray-600 transition-all hover:border-violet-300 hover:bg-violet-50 active:scale-95 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:border-violet-600 dark:hover:bg-violet-950/30"
                >
                  <Music className="h-5 w-5 text-rose-500" />
                  Cantar
                </button>
              </div>

              {/* Status */}
              <div className="mt-4 flex items-center gap-2">
                <Heart
                  className={`h-4 w-4 ${
                    pet.partner_id ? "text-rose-500" : "text-gray-400"
                  }`}
                />
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {pet.partner_id
                    ? "Conectado con tu compañero"
                    : "Esperando compañero..."}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Low happiness warning */}
        {isLow && (
          <div className="flex items-start gap-3 rounded-2xl bg-amber-50 p-5 dark:bg-amber-950/30">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
            <div>
              <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                ¡Tu mascota está un poco triste!
              </p>
              <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                Intenta interactuar con ella: aliméntala, juega o cántale.
                También puedes hacer actividades de bienestar para animarla.
              </p>
              <button
                onClick={() => handleInteract("pet_care")}
                className="mt-3 flex items-center gap-1.5 rounded-lg bg-amber-100 px-3 py-2 text-xs font-medium text-amber-700 transition-colors hover:bg-amber-200 dark:bg-amber-900/30 dark:text-amber-400"
              >
                <Heart className="h-3.5 w-3.5" />
                Darle cariño
              </button>
            </div>
          </div>
        )}

        {/* Invite code (if no partner yet) */}
        {!pet.partner_id && (
          <div className="rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-800">
            <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">
              Invita a tu compañero
            </h3>
            <p className="mb-3 text-xs text-gray-500 dark:text-gray-400">
              Comparte este código para que se conecte a tu mascota:
            </p>
            <div className="flex items-center gap-2">
              <div className="flex-1 rounded-lg bg-gray-100 px-4 py-2.5 font-mono text-sm font-medium text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                {pet.invite_code}
              </div>
              <button
                onClick={copyInviteCode}
                className="flex items-center gap-1.5 rounded-lg bg-violet-100 px-3 py-2.5 text-xs font-medium text-violet-700 transition-colors hover:bg-violet-200 dark:bg-violet-900/30 dark:text-violet-400"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copiar
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Tips */}
        <div className="rounded-2xl bg-violet-50 p-5 dark:bg-violet-950/20">
          <h3 className="mb-2 text-sm font-semibold text-violet-800 dark:text-violet-300">
            💡 Tips para mantener feliz a {pet.name}
          </h3>
          <ul className="space-y-1.5 text-xs text-violet-700 dark:text-violet-400">
            <li>• Haz check-ins emocionales regularmente</li>
            <li>• Completa actividades de bienestar</li>
            <li>• Interactúa con tu mascota: aliméntala, juega y cántale</li>
            {pet.partner_id && <li>• Tu compañero también puede ayudar ❤️</li>}
          </ul>
        </div>
      </div>
    );
  }

  // No pet yet
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Mascota Compartida
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Comparte una mascota virtual con alguien especial y cuídenla juntos.
        </p>
      </div>

      <div className="flex flex-col items-center rounded-2xl bg-white py-12 dark:bg-gray-800">
        <div className="mb-4 text-7xl animate-bounce">🐱</div>
        <h2 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
          ¿Listo para empezar?
        </h2>
        <p className="mb-6 max-w-sm text-center text-sm text-gray-500 dark:text-gray-400">
          Crea una mascota nueva o únete a una existente con un código de
          invitación.
        </p>

        {error && (
          <div className="mb-4 w-full max-w-sm rounded-lg bg-red-50 p-3 text-center text-sm text-red-600 dark:bg-red-900/30 dark:text-red-400">
            {error}
          </div>
        )}

        {mode === "none" && (
          <div className="flex gap-3">
            <button
              onClick={() => setMode("create")}
              className="rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:shadow-lg"
            >
              Crear mascota
            </button>
            <button
              onClick={() => setMode("join")}
              className="flex items-center gap-1.5 rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              <Link2 className="h-4 w-4" />
              Unirme
            </button>
          </div>
        )}

        {mode === "create" && (
          <div className="w-full max-w-sm space-y-3 px-4">
            <input
              value={petName}
              onChange={(e) => setPetName(e.target.value)}
              placeholder="Nombre de tu mascota"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-100 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
            <div className="flex gap-2">
              <button
                onClick={handleCreate}
                disabled={creating || !petName.trim()}
                className="flex-1 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              >
                {creating ? "Creando..." : "Crear"}
              </button>
              <button
                onClick={() => setMode("none")}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-600 dark:border-gray-600 dark:text-gray-400"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {mode === "join" && (
          <div className="w-full max-w-sm space-y-3 px-4">
            <input
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              placeholder="Código de invitación"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-mono focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-100 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
            <div className="flex gap-2">
              <button
                onClick={handleJoin}
                disabled={joining || !inviteCode.trim()}
                className="flex-1 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              >
                {joining ? "Uniéndose..." : "Unirme"}
              </button>
              <button
                onClick={() => setMode("none")}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-600 dark:border-gray-600 dark:text-gray-400"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
