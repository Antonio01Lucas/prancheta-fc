import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder";

if (process.env.NODE_ENV !== "production" && (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)) {
  console.warn("⚠️ Aviso: Faltam as variáveis de ambiente do Supabase no .env.local");
}

// Em ambiente de desenvolvimento, o Next.js recarrega os arquivos constantemente (Fast Refresh).
// Isso faz com que múltiplas instâncias do cliente do Supabase sejam criadas, gerando o aviso de "Multiple GoTrueClient instances".
// Abaixo, guardamos a instância no objeto `global` para reaproveitá-la e evitar esse problema.
const globalForSupabase = global as unknown as { supabase: SupabaseClient };

export const supabase =
  globalForSupabase.supabase || createClient(supabaseUrl, supabaseAnonKey);

if (process.env.NODE_ENV !== "production") {
  globalForSupabase.supabase = supabase;
}
