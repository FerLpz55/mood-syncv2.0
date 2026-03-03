import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

/**
 * Este endpoint es solo para testing/desarrollo
 * En producción, usa Supabase Edge Functions o una tarea de cron
 */
export async function POST(request: NextRequest) {
  // Verificar que solo se pueda llamar desde la misma aplicación o con un token
  const authHeader = request.headers.get("authorization");
  const expectedToken = process.env.CRON_SECRET || "dev-secret";

  if (!authHeader?.includes(expectedToken) && process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    // Crear cliente con permisos de service-role para insertar notificaciones
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error(
        "Missing SUPABASE_SERVICE_ROLE_KEY in environment variables"
      );
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    // Importar y ejecutar la lógica de notificaciones
    const { processAllNotifications } = await import(
      "@/lib/services/notification-engine"
    );

    const report = await processAllNotifications(supabase);

    return NextResponse.json({
      success: true,
      message: "Notifications processed successfully",
      report,
    });
  } catch (error) {
    console.error("Error processing notifications:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message:
          error instanceof Error ? error.message : "Unknown error occurred",
      },
      { status: 500 }
    );
  }
}

/**
 * GET para verificar que el endpoint está disponible
 */
export async function GET() {
  return NextResponse.json({
    message: "Notification trigger endpoint ready",
    description: "Send POST request with proper authorization to trigger notifications",
    note: "This endpoint is for development/testing. Use Supabase Edge Functions in production.",
  });
}
