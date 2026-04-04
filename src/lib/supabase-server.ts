import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";

// @ts-expect-error - CookieOptions from next/headers internal API
export const createSupabaseServerClient = async () => {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: unknown) {
          // @ts-expect-error - Supabase cookie options
          cookieStore.set({ name, value, ...options });
        },
        remove(name: string, options: unknown) {
          // @ts-expect-error - Supabase cookie options
          cookieStore.set({ name, value: "", ...options });
        },
      },
    }
  );
};