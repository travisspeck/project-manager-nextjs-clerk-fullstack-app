// import { createServerClient } from "@supabase/ssr";
// import { cookies } from "next/headers";

// export async function createClient() {
//     const cookieStore = await cookies();

//     return createServerClient(
//         process.env.NEXT_PUBLIC_SUPABASE_URL!,
//         process.env.NEXT_PUBLIC_SUPBASE_ANON_KEY!,
//         {
//             cookies: {
//                 getAll() {
//                     return cookieStore.getAll()
//                 },
//                 setAll(cookiesToSet) {
//                     try {
//                         cookiesToSet.forEach(({name, value, options}) =>
//                             cookieStore.set(name, value, options)
//                         );
//                     } catch {}
//                 },
//             },
//         }
//     );
// }

import { auth } from "@clerk/nextjs/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

export async function createClient() {
  const { getToken } = await auth();
  
  const token = await getToken();

  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: {
        headers: {
          // Injects Clerk's JWT so Row Level Security (RLS) works perfectly
          Authorization: token ? `Bearer ${token}` : "",
        },
      },
    }
  );
}
