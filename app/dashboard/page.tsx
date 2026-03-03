"use client";

import { useEffect, useState } from "react";
import { useAppStore } from "@/lib/store";
import { useRouter } from "next/navigation";
import PatientDashboard from "@/components/dashboard/PatientDashboard";
import AdminDashboard from "@/components/dashboard/AdminDashboard";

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
