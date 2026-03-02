/**
 * MoodSync – Secure API Helpers
 *
 * Provides standardised JSON responses, authentication guards, and safe error
 * handling so that internal details are never leaked to the client.
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// ─── Typed Responses ─────────────────────────────────────────────────────────

/**
 * Produce a consistent, safe JSON response.
 * Never pass raw Supabase / internal errors to the client.
 */
export function apiSuccess<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function apiError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

// ─── Authentication Guard ────────────────────────────────────────────────────

export interface AuthContext {
  userId: string;
  email: string;
}

/**
 * Authenticate the request using the Supabase session.
 * Returns the authenticated user or a 401 response.
 */
export async function requireAuth(): Promise<
  { user: AuthContext; error?: never } | { user?: never; error: NextResponse }
> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return { error: apiError("No autenticado", 401) };
    }

    return {
      user: {
        userId: user.id,
        email: user.email ?? "",
      },
    };
  } catch {
    return { error: apiError("Error de autenticación", 500) };
  }
}

/**
 * Authenticate + verify the user holds an `admin` role.
 */
export async function requireAdmin(): Promise<
  { userId: string; error?: never } | { userId?: never; error: NextResponse }
> {
  const auth = await requireAuth();
  if (auth.error) return { error: auth.error };

  try {
    const supabase = await createClient();
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", auth.user.userId)
      .single();

    if (profile?.role !== "admin") {
      return { error: apiError("No autorizado", 403) };
    }

    return { userId: auth.user.userId };
  } catch {
    return { error: apiError("Error de autorización", 500) };
  }
}

// ─── Safe Error Wrapping ─────────────────────────────────────────────────────

/**
 * Wraps an async handler so unhandled throws return a generic 500 instead of
 * leaking stack traces or internal error messages.
 */
export function safeHandler(
  handler: () => Promise<NextResponse>
): Promise<NextResponse> {
  return handler().catch((err) => {
    console.error("[API Error]", err);
    return apiError("Error interno del servidor", 500);
  });
}

// ─── JSON Body Parser ────────────────────────────────────────────────────────

/**
 * Safely parse a JSON request body. Returns null if malformed.
 */
export async function parseBody<T = Record<string, unknown>>(
  request: Request
): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}
