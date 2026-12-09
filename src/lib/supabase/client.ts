import { createBrowserClient } from "@supabase/ssr";

/** Browser Supabase client. Keys come ONLY from environment variables. */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
