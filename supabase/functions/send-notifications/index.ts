/**
 * Supabase Edge Function: send-notifications
 * 
 * Este endpoint se despliega en Supabase y procesa notificaciones automáticas
 * basadas en la inactividad y el comportamiento del usuario.
 * 
 * Deploy: supabase functions deploy send-notifications
 * Schedule: Use Supabase Cron Extension o llamar desde un servicio externo
 */

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";

interface Profile {
  id: string;
  email: string;
}

interface CheckIn {
  created_at: string;
}

interface UserActivity {
  completed_at: string | null;
}

interface InactivityAnalysis {
  daysSinceLastCheckIn: number;
  checkInCount: number;
  isInactive: boolean;
}

/**
 * Analiza la inactividad del usuario basada en sus check-ins
 */
async function analyzeUserInactivity(
  supabase: any,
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
        daysSinceLastCheckIn: 999,
        checkInCount: 0,
        isInactive: true,
      };
    }

    const lastCheckIn = new Date(checkIns[0].created_at);
    const now = new Date();
    const daysSince =
      (now.getTime() - lastCheckIn.getTime()) / (1000 * 60 * 60 * 24);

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
 */
async function recentNotificationExists(
  supabase: any,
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
 * Procesa todas las notificaciones pendientes
 */
async function processAllNotifications(supabase: any) {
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

        // Regla 1: Notificación por inactividad
        if (inactivity.isInactive) {
          const hasRecent = await recentNotificationExists(
            supabase,
            user.id,
            "reminder",
            24
          );

          if (!hasRecent) {
            const days = inactivity.daysSinceLastCheckIn;
            const { error } = await supabase.from("notifications").insert({
              user_id: user.id,
              type: "reminder",
              title: "¡Te extrañamos!",
              message:
                days > 7
                  ? `Hace ${days} días que no registras cómo te sientes. Tu bienestar es importante.`
                  : "Recuerda hacer tu check-in diario para cuidar tu salud mental.",
              read: false,
            });

            if (!error) {
              report.created++;
              report.details.push({
                userId: user.id,
                type: "reminder",
                sent: true,
              });
            }
          }
        }

        // Regla 2: Notificación de actividades completadas
        const { data: activities } = await supabase
          .from("user_activities")
          .select("*")
          .eq("user_id", user.id)
          .eq("completed", true)
          .order("completed_at", { ascending: false })
          .limit(1);

        if (activities && activities.length > 0) {
          const lastActivity = new Date(
            activities[0].completed_at || Date.now()
          );
          const hoursSince =
            (new Date().getTime() - lastActivity.getTime()) / (1000 * 60 * 60);

          if (hoursSince < 24) {
            const hasRecent = await recentNotificationExists(
              supabase,
              user.id,
              "pet",
              24
            );

            if (!hasRecent) {
              const { error } = await supabase.from("notifications").insert({
                user_id: user.id,
                type: "pet",
                title: "¡Tu mascota está feliz!",
                message:
                  "Completaste una actividad. Tu mascota virtual está muy contento contigo.",
                read: false,
              });

              if (!error) {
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

Deno.serve(async (req) => {
  // Handle CORS
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Verificar autenticación simple con un token
    const authHeader = req.headers.get("authorization");
    const expectedToken = Deno.env.get("NOTIFICATION_SECRET_KEY");

    if (
      expectedToken &&
      !authHeader?.includes(expectedToken) &&
      Deno.env.get("ENVIRONMENT") !== "development"
    ) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Crear cliente de Supabase con service role key
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error(
        "Missing SUPABASE configuration in environment variables"
      );
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    // Procesar notificaciones
    const report = await processAllNotifications(supabase);

    return new Response(
      JSON.stringify({
        success: true,
        message: "Notifications processed successfully",
        report,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({
        error: "Internal server error",
        message: error.message,
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
