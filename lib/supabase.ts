import { createClient } from '@supabase/supabase-js';

// Usamos process.env porque estamos en Next.js
// El "!" le dice a TypeScript: "Tranquilo, yo configuré el .env.local, estas variables sí existen"
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Faltan las variables de entorno de Supabase');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
