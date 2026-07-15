import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let browserClient: SupabaseClient | null = null;

export function isSupabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
}

export function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error(
      "Faltan NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
    );
  }

  browserClient ??= createClient(url, publishableKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });

  return browserClient;
}

export async function getAuthenticatedSupabaseClient() {
  const client = getSupabaseClient();
  const { data, error } = await client.auth.getSession();

  if (error) throw new Error(`No fue posible consultar la sesión de Supabase: ${error.message}`);
  if (data.session) return client;

  const { error: signInError } = await client.auth.signInAnonymously();
  if (signInError) {
    throw new Error(
      `Supabase rechazó la conexión porque las sesiones anónimas están desactivadas. Activa Authentication > General Configuration > Allow anonymous sign-ins y recarga la página. ${signInError.message}`,
    );
  }

  return client;
}
