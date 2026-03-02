"use client";

import { useAppStore } from "@/lib/store";
import PatientDashboard from "@/components/dashboard/PatientDashboard";
import AdminDashboard from "@/components/dashboard/AdminDashboard";

export default function DashboardPage() {
  const profile = useAppStore((s) => s.profile);

  if (profile?.role === "admin") {
    return <AdminDashboard />;
  }

  return <PatientDashboard />;
}
