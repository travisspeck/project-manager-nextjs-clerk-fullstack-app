// "use client";

// import { createContext, useContext, useEffect, useState } from "react";
// import { createClient, SupabaseClient } from "@supabase/supabase-js";
// import { useSession } from "@clerk/nextjs";

// type SupabaseContext = {
//   supabase: SupabaseClient | null;
//   isLoaded: boolean;
// };
// const Context = createContext<SupabaseContext>({
//   supabase: null,
//   isLoaded: false,
// });

// export default function SupabaseProvider({
//   children,
// }: {
//   children: React.ReactNode;
// }) {
//   const { session } = useSession();
//   const [supabase, setSupabase] = useState<SupabaseClient | null>(null);
//   const [isLoaded, setIsLoaded] = useState<boolean>(false);

//   useEffect(() => {
//     if (!session) return;
//     const client = createClient(
//         process.env.NEXT_PUBLIC_SUPABASE_URL!,
//         process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
//       {
//         accessToken: async () => session?.getToken() ?? null,
//       }
//     );

//     setSupabase(client);
//     setIsLoaded(true);
//   }, [session?.id]);

//   return (
//     <Context.Provider value={{ supabase, isLoaded }}>
//       {!isLoaded ? <div> Loading...</div> : children}
//     </Context.Provider>
//   );
// }

// export const useSupabase = () => {
//   const context = useContext(Context);
//   if (context === undefined) {
//     throw new Error("useSupabase needs to be inside the provider");
//   }

//   return context;
// };

"use client";

import { createContext, useContext, useMemo, useRef, useEffect } from "react";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { useSession } from "@clerk/nextjs";

type SupabaseContext = {
  supabase: SupabaseClient | null;
  isLoadingAuth: boolean;
};

const Context = createContext<SupabaseContext>({
  supabase: null,
  isLoadingAuth: true,
});

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export default function SupabaseProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { session, isLoaded: isClerkLoaded } = useSession();
  
  // Use a ref to store the latest session object without triggering re-memos
  const sessionRef = useRef(session);

  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  // The client is created EXACTLY once because the dependency array is empty []
  const supabase = useMemo(() => {
    return createClient(supabaseUrl, supabaseAnonKey, {
      accessToken: async () => {
        const currentSession = sessionRef.current;
        if (!currentSession) return null;
        try {
          // REMOVED { template: "supabase" } HERE:
          // Native integration reads the plain default session token automatically.
          return await currentSession.getToken() ?? null;
        } catch (e) {
          console.error("Clerk token retrieval failed:", e);
          return null;
        }
      },
    });
  }, []); // Empty array guarantees instance stability across the entire app lifetime


  return (
    <Context.Provider value={{ supabase, isLoadingAuth: !isClerkLoaded }}>
      {children}
    </Context.Provider>
  );
}

export const useSupabase = () => {
  const context = useContext(Context);
  if (context === undefined) {
    throw new Error("useSupabase needs to be inside the provider");
  }
  return context;
};