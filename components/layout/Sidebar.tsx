"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useAppStore } from "@/lib/store";
import { useTranslation } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import {
  Heart,
  LayoutDashboard,
  MessageSquare,
  Lightbulb,
  PawPrint,
  Settings,
  Bell,
  BarChart3,
  Users,
  LogOut,
  Menu,
} from "lucide-react";

const patientNavKeys = [
  { href: "/dashboard", key: "sidebar.home", icon: LayoutDashboard },
  { href: "/dashboard/checkin", key: "sidebar.checkin", icon: MessageSquare },
  { href: "/dashboard/activities", key: "sidebar.activities", icon: Lightbulb },
  { href: "/dashboard/pet", key: "sidebar.pet", icon: PawPrint },
  { href: "/dashboard/history", key: "sidebar.history", icon: BarChart3 },
  { href: "/dashboard/notifications", key: "sidebar.notifications", icon: Bell },
  { href: "/dashboard/settings", key: "sidebar.settings", icon: Settings },
];

const adminNavKeys = [
  { href: "/dashboard", key: "sidebar.panel", icon: LayoutDashboard },
  { href: "/dashboard/patients", key: "sidebar.patients", icon: Users },
  { href: "/dashboard/stats", key: "sidebar.stats", icon: BarChart3 },
  { href: "/dashboard/settings", key: "sidebar.settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, sidebarOpen, setSidebarOpen } = useAppStore();
  const { t } = useTranslation();
  const isAdmin = profile?.role === "admin";
  const nav = isAdmin ? adminNavKeys : patientNavKeys;

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      {/* Mobile toggle — only visible when sidebar is closed */}
      {!sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(true)}
          className="fixed left-4 top-4 z-50 rounded-xl bg-white p-2 shadow-lg lg:hidden dark:bg-gray-800"
        >
          <Menu className="h-5 w-5 text-gray-600 dark:text-gray-300" />
        </button>
      )}

      {/* Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 flex h-full w-64 flex-col border-r border-gray-200 bg-white transition-transform duration-200 lg:translate-x-0 dark:border-gray-700 dark:bg-gray-900",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Brand */}
        <div className="flex items-center gap-3 px-6 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-rose-500">
            <Heart className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">
              MoodSync
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {isAdmin ? t("sidebar.admin") : t("sidebar.patient")}
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 py-4">
          {nav.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300"
                    : "text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                )}
              >
                <item.icon className="h-5 w-5" />
                {t(item.key)}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div className="border-t border-gray-200 p-4 dark:border-gray-700">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-400 to-rose-400 text-sm font-bold text-white">
              {profile?.full_name?.charAt(0)?.toUpperCase() ?? "U"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-gray-900 dark:text-white">
                {profile?.full_name ?? t("sidebar.user")}
              </p>
              <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                {profile?.email ?? ""}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            <LogOut className="h-4 w-4" />
            {t("sidebar.logout")}
          </button>
        </div>
      </aside>
    </>
  );
}
