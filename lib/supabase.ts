import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Optional Supabase wiring. The app is fully functional with ZERO env vars
 * (cart/orders persist in localStorage, APIs run in-memory).
 * When NEXT_PUBLIC_SUPABASE_URL + ANON_KEY are set (see .env.example),
 * API routes additionally mirror orders/sample-requests into Supabase
 * tables `khanak_orders` / `khanak_sample_requests` (see supabase/schema.sql).
 */
export function getSupabaseServer(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || key.includes('your-')) return null;
  try { return createClient(url, key, { auth: { persistSession: false } }); } catch { return null; }
}
export function getSupabaseBrowser(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || key.includes('your-')) return null;
  try { return createClient(url, key); } catch { return null; }
}
