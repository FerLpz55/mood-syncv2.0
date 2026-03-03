import { createClient } from "@supabase/supabase-js";

async function run() {
    const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
        console.error("Missing env vars");
        return;
    }

    // Use service role to inspect shared_pets table
    const adminClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Try to read a shared_pet 
    const { data: pets, error: petsError } = await adminClient.from("shared_pets").select("*").limit(1);
    console.log("Existing pets via admin:", pets, petsError);

    // Authenticate as olivosdeveloper@gmail.com
    const userClient = createClient(SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
    const { data: authData, error: authError } = await userClient.auth.signInWithPassword({
        email: "olivosdeveloper@gmail.com",
        password: "Chayotal19@"
    });

    if (authError || !authData.user) {
        console.error("Login failed:", authError);
        return;
    }

    console.log("Logged in as:", authData.user.id);

    // Test inserting a shared_pet
    const inviteCode = Math.random().toString(36).substring(2, 10);
    const { data: insertData, error: insertError } = await userClient
        .from("shared_pets")
        .insert({
            name: "TestPetNode",
            owner_id: authData.user.id,
            invite_code: inviteCode,
            happiness_percent: 50
        })
        .select()
        .single();

    if (insertError) {
        console.error("Insert error:", JSON.stringify(insertError, null, 2));
    } else {
        console.log("Insert success:", insertData);
    }
}

run();
