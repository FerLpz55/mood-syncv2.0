import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Profile, CheckIn, AppNotification, SharedPet, Recommendation } from "@/types";

interface AppState {
  // Auth
  profile: Profile | null;
  setProfile: (profile: Profile | null) => void;

  // Theme
  theme: "light" | "dark" | "system";
  setTheme: (theme: "light" | "dark" | "system") => void;

  // Check-ins
  checkIns: CheckIn[];
  setCheckIns: (checkIns: CheckIn[]) => void;
  addCheckIn: (checkIn: CheckIn) => void;

  // Notifications
  notifications: AppNotification[];
  setNotifications: (notifications: AppNotification[]) => void;
  addNotification: (notification: AppNotification) => void;
  markNotificationRead: (id: string) => void;

  // Shared Pet
  sharedPet: SharedPet | null;
  setSharedPet: (pet: SharedPet | null) => void;

  // Recommendations
  recommendations: Recommendation[];
  setRecommendations: (recs: Recommendation[]) => void;

  // Sidebar
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;

  // Onboarding
  onboardingComplete: boolean;
  setOnboardingComplete: (complete: boolean) => void;

  // Language
  language: string;
  setLanguage: (language: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Auth
      profile: null,
      setProfile: (profile) => set({ profile }),

      // Theme
      theme: "system",
      setTheme: (theme) => set({ theme }),

      // Check-ins
      checkIns: [],
      setCheckIns: (checkIns) => set({ checkIns }),
      addCheckIn: (checkIn) =>
        set((state) => ({ checkIns: [checkIn, ...state.checkIns] })),

      // Notifications
      notifications: [],
      setNotifications: (notifications) => set({ notifications }),
      addNotification: (notification) =>
        set((state) => ({
          notifications: [notification, ...state.notifications],
        })),
      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        })),

      // Shared Pet
      sharedPet: null,
      setSharedPet: (sharedPet) => set({ sharedPet }),

      // Recommendations
      recommendations: [],
      setRecommendations: (recommendations) => set({ recommendations }),

      // Sidebar
      sidebarOpen: false,
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),

      // Onboarding
      onboardingComplete: false,
      setOnboardingComplete: (onboardingComplete) => set({ onboardingComplete }),

      // Language
      language: "es",
      setLanguage: (language) => set({ language }),
    }),
    {
      name: "moodsync-storage",
      partialize: (state) => ({ theme: state.theme, onboardingComplete: state.onboardingComplete, language: state.language }),
    }
  )
);
