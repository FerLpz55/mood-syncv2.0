"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useAppStore } from "@/lib/store";
import { useRouter } from "next/navigation";

// Lazy load dashboards (AdminDashboard has heavy recharts)
const PatientDashboard = dynamic(
  () => import("@/components/dashboard/PatientDashboard"),
  {
    loading: () => (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />
      </div>
    ),
  }
);
const AdminDashboard = dynamic(
  () => import("@/components/dashboard/AdminDashboard"),
  {
    loading: () => (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />
      </div>
    ),
  }
);

export default function DashboardPage() {
  const profile = useAppStore((s) => s.profile);
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is authenticated
    if (!profile) {
      router.push("/login");
      return;
    }
    setIsLoading(false);
  }, [profile, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Cargando...</div>
      </div>
    );
  }

  // Render appropriate dashboard based on user role
  if (profile?.role === "admin") {
    return <AdminDashboard />;
  }

  return <PatientDashboard />;
}
