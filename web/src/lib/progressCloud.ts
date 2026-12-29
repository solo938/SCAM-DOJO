import type { User } from "@supabase/supabase-js";
import type { Attempt } from "@/types";
import { supabase } from "@/lib/supabase";

export async function loadCloudAttempts(user: User): Promise<Attempt[] | null> {
  if (!supabase) throw new Error("Supabase is not configured.");

  const { data, error } = await supabase
    .from("user_progress")
    .select("data")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) throw error;

  const attempts = data?.data?.attempts;
  return Array.isArray(attempts) ? attempts as Attempt[] : null;
}

export async function saveCloudAttempts(user: User, attempts: Attempt[]) {
  if (!supabase) throw new Error("Supabase is not configured.");

  const { error } = await supabase
    .from("user_progress")
    .upsert({
      user_id: user.id,
      data: { attempts: attempts.slice(-100) },
      updated_at: new Date().toISOString(),
    }, { onConflict: "user_id" });

  if (error) throw error;
}
