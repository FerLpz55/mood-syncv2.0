import { createClient } from "@supabase/supabase-js";

async function run() {
    const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

    const userClient = createClient(SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
    const { data: authData, error: authError } = await userClient.auth.signInWithPassword({
        email: "olivosdeveloper@gmail.com",
        password: "Chayotal19@"
    });

    const inviteCode = Math.random().toString(36).substring(2, 10);

    // Test insert WITHOUT select
    const { data: insertData, error: insertError } = await userClient
        .from("shared_pets")
        .insert({
            name: "TestPetNodeNoSelect",
            owner_id: authData.user.id,
            invite_code: inviteCode,
            happiness_percent: 50
        }); // removed .select()!

    console.log("Insert without select result:", insertError ? insertError : "Success");
}

run();
