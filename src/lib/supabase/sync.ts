import type { AppSettings, Budget, Expense, Goal } from "@/types/expense";
import { getSupabaseBrowserClient } from "./client";

export type CloudSnapshot = {
  expenses: Expense[];
  budget: Budget;
  goals: Goal[];
  settings?: AppSettings;
};

/**
 * Push full snapshot for the signed-in user.
 * Tables: profiles (optional), user_data (jsonb blob) — simple & reliable for portfolio.
 */
export async function pushUserData(
  userId: string,
  data: CloudSnapshot
): Promise<{ error?: string }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { error: "Supabase not configured" };

  const { error } = await supabase.from("user_data").upsert(
    {
      user_id: userId,
      payload: data,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );

  if (error) return { error: error.message };
  return {};
}

export async function pullUserData(
  userId: string
): Promise<{ data?: CloudSnapshot; error?: string }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { error: "Supabase not configured" };

  const { data, error } = await supabase
    .from("user_data")
    .select("payload")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) return { error: error.message };
  if (!data?.payload) return {};
  return { data: data.payload as CloudSnapshot };
}

export async function uploadReceipt(
  userId: string,
  expenseId: string,
  dataUrl: string
): Promise<{ url?: string; error?: string }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { error: "Supabase not configured" };

  const match = dataUrl.match(/^data:(.+);base64,(.+)$/);
  if (!match) return { error: "Invalid receipt data" };

  const contentType = match[1];
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

  const path = `${userId}/${expenseId}.jpg`;
  const { error } = await supabase.storage
    .from("receipts")
    .upload(path, bytes, { contentType, upsert: true });

  if (error) return { error: error.message };

  const { data } = supabase.storage.from("receipts").getPublicUrl(path);
  return { url: data.publicUrl };
}
