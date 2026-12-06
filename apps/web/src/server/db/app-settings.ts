import { getSupabaseClient } from "./supabase.ts";

/**
 * Operator settings stored in Supabase so every Vercel instance sees the same value.
 * Returns undefined when Supabase is not configured or the table is missing, so
 * callers can fall back to local state.
 */
export async function readAppSetting<T>(key: string): Promise<T | undefined> {
  const supabase = getSupabaseClient();
  if (!supabase) return undefined;
  try {
    const { data, error } = await supabase.from("app_settings").select("value").eq("key", key).maybeSingle();
    if (error || !data) return undefined;
    return data.value as T;
  } catch {
    return undefined;
  }
}

/** Writes a setting. Returns false when it could not be stored in Supabase. */
export async function writeAppSetting(key: string, value: unknown): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;
  try {
    const { error } = await supabase
      .from("app_settings")
      .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: "key" });
    if (error) {
      console.warn(`[app_settings] could not store ${key}: ${error.message}`);
      return false;
    }
    return true;
  } catch (err) {
    console.warn(`[app_settings] could not store ${key}:`, err);
    return false;
  }
}

export const OUTBOUND_PAUSED_KEY = "outbound_sending_paused";
