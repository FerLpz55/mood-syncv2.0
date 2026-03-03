import { SupabaseClient } from "@supabase/supabase-js";
import type { Profile, CheckIn, AppNotification } from "@/types";

export interface NotificationTrigger {
  type:
    | "inactivity_reminder"
    | "pet_reminder"
    | "crisis_support"
    | "achievement";
  userId: string;
  title: string;
  message: string;
  metadata?: Record<string, any>;
}

interface InactivityAnalysis {
  daysSinceLastCheckIn: number;
  checkInCount: number;
  isInactive: boolean;
}

/**
 * Analiza la inactividad del usuario basada en sus check-ins
 * @param supabase Cliente de Supabase con permisos de service-role
 * @param userId ID del usuario
 * @returns Análisis de inactividad
 */
export async function analyzeUserInactivity(
  supabase: SupabaseClient,
  userId: string
): Promise<InactivityAnalysis> {
  try {
    const { data: checkIns } = await supabase
      .from("check_ins")
      .select("created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1);

    if (!checkIns || checkIns.length === 0) {
      return {
        daysSinceLastCheckIn: 999, // usuario nunca hizo check-in
        checkInCount: 0,
        isInactive: true,
      };
    }

    const lastCheckIn = new Date(checkIns[0].created_at);
    const now = new Date();
    const daysSince =
      (now.getTime() - lastCheckIn.getTime()) / (1000 * 60 * 60 * 24);

    // Consideramos inactivo si hace más de 2 días que no hace check-in
    return {
      daysSinceLastCheckIn: Math.floor(daysSince),
      checkInCount: checkIns.length,
      isInactive: daysSince > 2,
    };
  } catch (error) {
    console.error("Error analyzing user inactivity:", error);
    return {
      daysSinceLastCheckIn: 0,
      checkInCount: 0,
      isInactive: false,
    };
  }
}

/**
 * Verifica si el usuario ya recibió una notificación similar recientemente
 * @param supabase Cliente de Supabase
 * @param userId ID del usuario
 * @param notificationType Tipo de notificación
 * @param hoursAgo Cuántas horas atrás buscar
 * @returns true si ya existe una notificación similar reciente
 */
export async function recentNotificationExists(
  supabase: SupabaseClient,
  userId: string,
  notificationType: string,
  hoursAgo: number = 24
): Promise<boolean> {
  try {
    const cutoffTime = new Date(
      Date.now() - hoursAgo * 60 * 60 * 1000
    ).toISOString();

    const { data, count } = await supabase
      .from("notifications")
      .select("id", { count: "exact" })
      .eq("user_id", userId)
      .eq("type", notificationType)
      .gt("created_at", cutoffTime);

    return (count || 0) > 0;
  } catch (error) {
    console.error("Error checking recent notifications:", error);
    return false;
  }
}

/**
 * Crea una notificación para un usuario
 * @param supabase Cliente de Supabase con permisos de service-role
 * @param notification Datos de la notificación
 * @returns true si se creó exitosamente
 */
export async function createNotification(
  supabase: SupabaseClient,
  notification: Omit<AppNotification, "id" | "created_at">
): Promise<boolean> {
  try {
    const { error } = await supabase.from("notifications").insert({
      user_id: notification.user_id,
      title: notification.title,
      message: notification.message,
      type: notification.type,
      read: false,
    });

    if (error) {
      console.error("Error creating notification:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error creating notification:", error);
    return false;
  }
}

/**
 * Procesa todas las notificaciones pendientes
 * Ejecuta la lógica de decisión para enviar notificaciones
 * @param supabase Cliente de Supabase con permisos de service-role
 * @returns Reporte de notificaciones enviadas
 */
export async function processAllNotifications(supabase: SupabaseClient) {
  const report = {
    processed: 0,
    created: 0,
    errors: 0,
    details: [] as Array<{ userId: string; type: string; sent: boolean }>,
  };

  try {
    // Obtener todos los usuarios activos
    const { data: users } = await supabase
      .from("profiles")
      .select("id, email")
      .eq("role", "patient");

    if (!users || users.length === 0) {
      console.log("No users found to process notifications");
      return report;
    }

    console.log(`Processing notifications for ${users.length} users`);

    for (const user of users) {
      report.processed++;

      try {
        // Analizar inactividad
        const inactivity = await analyzeUserInactivity(supabase, user.id);

        // Regla 1: Notificación por inactividad (sin check-in en >2 días)
        if (inactivity.isInactive) {
          const hasRecent = await recentNotificationExists(
            supabase,
            user.id,
            "reminder",
            24
          );

          if (!hasRecent) {
            const days = inactivity.daysSinceLastCheckIn;
            const sent = await createNotification(supabase, {
              user_id: user.id,
              type: "reminder",
              title: "¡Te extrañamos!",
              message:
                days > 7
                  ? `Hace ${days} días que no registras cómo te sientes. Tu bienestar es importante.`
                  : "Recuerda hacer tu check-in diario para cuidar tu salud mental.",
              read: false,
            });

            if (sent) {
              report.created++;
              report.details.push({
                userId: user.id,
                type: "reminder",
                sent: true,
              });
            }
          }
        }

        // Regla 2: Notificación de la mascota (completó actividades)
        const { data: activities } = await supabase
          .from("user_activities")
          .select("*")
          .eq("user_id", user.id)
          .eq("completed", true)
          .order("completed_at", { ascending: false })
          .limit(1);

        if (activities && activities.length > 0) {
          const lastActivity = new Date(activities[0].completed_at || Date.now());
          const hoursSince =
            (new Date().getTime() - lastActivity.getTime()) / (1000 * 60 * 60);

          // Si completó actividad hace menos de 24h
          if (hoursSince < 24) {
            const hasRecent = await recentNotificationExists(
              supabase,
              user.id,
              "pet",
              24
            );

            if (!hasRecent) {
              const sent = await createNotification(supabase, {
                user_id: user.id,
                type: "pet",
                title: "¡Tu mascota está feliz!",
                message:
                  "Completaste una actividad. Tu mascota virtual está muy contento contigo.",
                read: false,
              });

              if (sent) {
                report.created++;
                report.details.push({
                  userId: user.id,
                  type: "pet",
                  sent: true,
                });
              }
            }
          }
        }
      } catch (error) {
        console.error(`Error processing user ${user.id}:`, error);
        report.errors++;
      }
    }

    return report;
  } catch (error) {
    console.error("Error in processAllNotifications:", error);
    throw error;
  }
}
