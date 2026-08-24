import { MemoryLeadStore } from "@/lib/storage/memory";
import { SupabaseLeadStore } from "@/lib/storage/supabase";
import type { LeadStore } from "@/lib/storage/types";

let store: LeadStore | null = null;

export function getLeadStore(): LeadStore {
  if (store) return store;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  store = url && key ? new SupabaseLeadStore(url, key) : new MemoryLeadStore();
  return store;
}

export type { LeadStore } from "@/lib/storage/types";
