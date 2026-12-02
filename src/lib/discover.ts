import "server-only";
import { db } from "@/lib/supabase";

// Favourite areas live in settings.interests, in the order they were added.
// Chats and saved ideas are labelled with one when it fits.
export async function favoriteAreas(): Promise<string[]> {
  const { data } = await db().from("settings").select("interests").eq("id", 1).maybeSingle();
  return data?.interests ?? [];
}
