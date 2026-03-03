"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { createClient } from "@/lib/supabase/client";
import { useAppStore } from "@/lib/store";
import Sidebar from "@/components/layout/Sidebar";
import { CrisisButton } from "@/components/CrisisButton";
import type { Profile } from "@/types";

// Lazy load heavy components
const OnboardingFlow = dynamic(
  () => import("@/components/onboarding/OnboardingFlow"),
  { ssr: false }
);
const VoiceAssistant = dynamic(
  () => import("@/components/VoiceAssistant"),
  { ssr: false }
);

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile, setProfile, onboardingComplete, setOnboardingComplete } = useAppStore();
  const [loading, setLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();

        if (data) {
          setProfile(data as Profile);
        }
      }
      setLoading(false);
    }
    loadProfile();
  }, [setProfile]);

  // Show onboarding for patients who haven't completed it
  useEffect(() => {
    if (!loading && profile && profile.role === "patient" && !onboardingComplete) {
      setShowOnboarding(true);
    }
  }, [loading, profile, onboardingComplete]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Cargando...
          </p>
        </div>
      </div>
    );
  }

  const isPatient = profile?.role === "patient";

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Onboarding overlay */}
      {showOnboarding && (
        <OnboardingFlow
          onComplete={() => {
            setOnboardingComplete(true);
            setShowOnboarding(false);
          }}
        />
      )}

      <Sidebar />
      <main className="lg:pl-64">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8 pt-16 lg:pt-6">
          {children}
        </div>
      </main>

      {/* Floating components for patients */}
      {isPatient && (
        <>
          <CrisisButton />
          <VoiceAssistant />
        </>
      )}
    </div>
  );
}
