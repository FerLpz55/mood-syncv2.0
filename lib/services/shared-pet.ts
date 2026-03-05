import { createClient } from "@/lib/supabase/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { SharedPet } from "@/types";
import { nanoid } from "@/lib/utils";

export async function createSharedPet(
  userId: string,
  petName: string,
  client?: SupabaseClient
): Promise<SharedPet> {
  const supabase = client ?? await createClient();
  const inviteCode = nanoid(8);

  const { data, error } = await supabase
    .from("shared_pets")
    .insert({
      name: petName,
      owner_id: userId,
      invite_code: inviteCode,
      happiness_percent: 50,
    })
    .select()
    .single();

  if (error) {
    console.error("[createSharedPet]", error.message, error.code, error.details);
    throw new Error(`No se pudo crear la mascota: ${error.message}`);
  }
  return data as SharedPet;
}

export async function joinSharedPet(
  userId: string,
  inviteCode: string,
  client?: SupabaseClient
): Promise<SharedPet> {
  const supabase = client ?? await createClient();

  // Find the pet by invite codeg
  const { data: pet, error: findError } = await supabase
    .from("shared_pets")
    .select("*")
    .eq("invite_code", inviteCode)
    .single();

  if (findError || !pet) throw new Error("Código de invitación no válido");

  // Check user is not the owner
  if (pet.owner_id === userId)
    throw new Error("No puedes unirte a tu propia mascota");

  // Atomic conditional update — only set partner_id if it is still null.
  // This prevents the race condition where two users join simultaneously.
  const { data, error } = await supabase
    .from("shared_pets")
    .update({ partner_id: userId })
    .eq("id", pet.id)
    .is("partner_id", null) // guard: only if slot is still empty
    .select()
    .single();

  if (error || !data) throw new Error("Esta mascota ya tiene dos personas");
  return data as SharedPet;
}

export async function getUserSharedPet(
  userId: string,
  client?: SupabaseClient
): Promise<SharedPet | null> {
  const supabase = client ?? await createClient();

  const { data, error } = await supabase
    .from("shared_pets")
    .select("*")
    .or(`owner_id.eq.${userId},partner_id.eq.${userId}`)
    .maybeSingle();

  if (error) throw error;
  return data as SharedPet | null;
}

export async function updatePetHappiness(petId: string, client?: SupabaseClient): Promise<number> {
  const supabase = client ?? await createClient();

  // Get the pet first
  const { data: pet } = await supabase
    .from("shared_pets")
    .select("*")
    .eq("id", petId)
    .single();

  if (!pet) throw new Error("Mascota no encontrada");

  // Count today's activities for both users
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const userIds = [pet.owner_id, pet.partner_id].filter(Boolean);

  const { count: activityCount } = await supabase
    .from("user_activities")
    .select("*", { count: "exact", head: true })
    .in("user_id", userIds)
    .eq("completed", true)
    .gte("created_at", today.toISOString());

  // Calculate happiness: max 100%, based on activities from both people
  // 2 activities each (4 total) = 100%
  const maxActivities = userIds.length * 2;
  const happiness = Math.min(
    100,
    Math.round(((activityCount ?? 0) / maxActivities) * 100)
  );

  // Update the pet
  await supabase
    .from("shared_pets")
    .update({ happiness_percent: happiness })
    .eq("id", petId);

  return happiness;
}
