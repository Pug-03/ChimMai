import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase client (Phase 1 foundation).
 *
 * The client is created only when both env vars are present. Until you add a
 * real project's keys to `.env`, `supabase` is null and the app keeps using its
 * existing localStorage-based storage — so nothing breaks before Phase 2 wires
 * the data layer to Postgres.
 */
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(url && anonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url!, anonKey!, {
      auth: { persistSession: true, autoRefreshToken: true },
    })
  : null;
