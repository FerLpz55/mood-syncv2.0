"use client";

import { useState, useEffect, useRef } from "react";
import { useAppStore } from "@/lib/store";
import { useTranslation } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/client";
import {
  Moon,
  Sun,
  Monitor,
  Camera,
  Loader2,
  Check,
  Upload,
  RotateCcw,
  Globe,
  ChevronDown,
} from "lucide-react";

export default function SettingsPage() {
  const { profile, setProfile, theme, setTheme, language, setLanguage } = useAppStore();
  const { t } = useTranslation();
  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile) setFullName(profile.full_name);
  }, [profile]);

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !profile) return;

    // Validate file
    if (!file.type.startsWith("image/")) return;
    if (file.size > 5 * 1024 * 1024) return; // 5MB max

    setUploading(true);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop();
      const fileName = `${profile.id}/avatar.${ext}`;

      // Upload to Supabase storage
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(fileName, file, { upsert: true });

      if (uploadError) {
        console.error("Upload error:", uploadError);
        setUploading(false);
        return;
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from("avatars")
        .getPublicUrl(fileName);

      if (urlData?.publicUrl) {
        // Update profile with avatar URL
        const res = await fetch("/api/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ avatar_url: urlData.publicUrl }),
        });
        const data = await res.json();
        if (data.profile) {
          setProfile(data.profile);
        }
      }
    } catch (err) {
      console.error("Photo upload failed:", err);
    } finally {
      setUploading(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    setSaved(false);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name: fullName, theme }),
      });
      const data = await res.json();
      if (data.profile) {
        setProfile(data.profile);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } catch {
      // handle
    } finally {
      setSaving(false);
    }
  }

  function handleResetOnboarding() {
    useAppStore.getState().setOnboardingComplete(false);
  }

  const themeOptions = [
    { value: "light" as const, label: t("settings.theme.light"), icon: Sun },
    { value: "dark" as const, label: t("settings.theme.dark"), icon: Moon },
    { value: "system" as const, label: t("settings.theme.system"), icon: Monitor },
  ];

  const languageOptions = [
    { value: "es", label: "Español", flag: "🇲🇽" },
    { value: "en", label: "English", flag: "🇺🇸" },
    { value: "fr", label: "Français", flag: "🇫🇷" },
    { value: "pt", label: "Português", flag: "🇧🇷" },
    { value: "de", label: "Deutsch", flag: "🇩🇪" },
    { value: "it", label: "Italiano", flag: "🇮🇹" },
    { value: "ja", label: "日本語", flag: "🇯🇵" },
    { value: "ko", label: "한국어", flag: "🇰🇷" },
    { value: "zh", label: "中文", flag: "🇨🇳" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {t("settings.title")}
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {t("settings.subtitle")}
        </p>
      </div>

      {/* Profile */}
      <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-gray-800">
        <h2 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">
          {t("settings.profile")}
        </h2>

        <div className="mb-6 flex items-center gap-4">
          <div className="relative">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-violet-400 to-rose-400 text-2xl font-bold text-white overflow-hidden">
              {profile?.avatar_url &&
              profile.avatar_url.startsWith("https://") ? (
                <img
                  src={profile.avatar_url}
                  alt="Avatar"
                  className="h-full w-full rounded-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                profile?.full_name?.charAt(0)?.toUpperCase() ?? "U"
              )}
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-md dark:bg-gray-700 transition-colors hover:bg-gray-100 dark:hover:bg-gray-600"
            >
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin text-gray-500" />
              ) : (
                <Camera className="h-4 w-4 text-gray-500" />
              )}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              {t("settings.profilePhoto")}
            </p>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="text-xs text-violet-600 hover:underline dark:text-violet-400"
            >
              {uploading ? t("settings.uploading") : t("settings.changePhoto")}
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              {t("settings.name")}
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm transition-colors focus:border-violet-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-100 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-violet-500 dark:focus:ring-violet-900"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              {t("settings.email")}
            </label>
            <input
              type="email"
              value={profile?.email ?? ""}
              disabled
              className="w-full rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-sm text-gray-500 dark:border-gray-600 dark:bg-gray-700/50 dark:text-gray-400"
            />
          </div>
        </div>
      </div>

      {/* Theme */}
      <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-gray-800">
        <h2 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">
          {t("settings.appearance")}
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {themeOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setTheme(opt.value)}
              className={`flex items-center gap-3 rounded-xl border p-4 transition-all ${
                theme === opt.value
                  ? "border-violet-400 bg-violet-50 dark:border-violet-600 dark:bg-violet-950/30"
                  : "border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600"
              }`}
            >
              <opt.icon
                className={`h-5 w-5 ${
                  theme === opt.value
                    ? "text-violet-600 dark:text-violet-400"
                    : "text-gray-400"
                }`}
              />
              <span
                className={`text-sm font-medium ${
                  theme === opt.value
                    ? "text-violet-700 dark:text-violet-300"
                    : "text-gray-600 dark:text-gray-300"
                }`}
              >
                {opt.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Language */}
      <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-gray-800">
        <h2 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">
          {t("settings.language")}
        </h2>
        <div className="relative">
          <Globe className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full appearance-none rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-10 text-sm text-gray-900 transition-colors focus:border-violet-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-100 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-violet-500 dark:focus:ring-violet-900"
          >
            {languageOptions.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-white text-gray-900 dark:bg-gray-800 dark:text-white">
                {opt.flag}  {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        </div>
      </div>

      {/* Other options */}
      <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-gray-800">
        <h2 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">
          {t("settings.other")}
        </h2>
        <button
          onClick={handleResetOnboarding}
          className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-600 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          <RotateCcw className="h-4 w-4" />
          {t("settings.resetOnboarding")}
        </button>
      </div>

      {/* Save */}
      <button
        onClick={handleSave}
        disabled={saving}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-rose-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition-all hover:shadow-xl disabled:opacity-50 dark:shadow-violet-900/30"
      >
        {saving ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Guardando...
          </>
        ) : saved ? (
          <>
            <Check className="h-4 w-4" />
            {t("common.saved")}
          </>
        ) : (
          t("common.save")
        )}
      </button>
    </div>
  );
}
