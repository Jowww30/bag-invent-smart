 import { useEffect, useState } from "react";
 import { User, Session } from "@supabase/supabase-js";
 import { supabase } from "@/integrations/supabase/client";
<<<<<<< HEAD
 import { clearOtpSessionState } from "@/lib/authOtp";
=======
>>>>>>> d3b0dea0e894a87b4f42abd9e09c982def394129
 
 interface Profile {
   id: string;
   user_id: string;
   company_name: string;
   first_name: string | null;
   last_name: string | null;
   phone_number: string | null;
 }
 
 export function useAuth() {
   const [user, setUser] = useState<User | null>(null);
   const [session, setSession] = useState<Session | null>(null);
   const [profile, setProfile] = useState<Profile | null>(null);
   const [loading, setLoading] = useState(true);
 
   useEffect(() => {
     // Set up auth state listener FIRST
     const { data: { subscription } } = supabase.auth.onAuthStateChange(
       async (event, session) => {
         setSession(session);
         setUser(session?.user ?? null);
         
         if (session?.user) {
           // Fetch profile after auth state change
           setTimeout(async () => {
             const { data } = await supabase
               .from("profiles")
               .select("*")
               .eq("user_id", session.user.id)
               .maybeSingle();
             setProfile(data);
           }, 0);
         } else {
           setProfile(null);
<<<<<<< HEAD
           clearOtpSessionState();
=======
>>>>>>> d3b0dea0e894a87b4f42abd9e09c982def394129
         }
         
         setLoading(false);
       }
     );
 
     // Then get initial session
     supabase.auth.getSession().then(({ data: { session } }) => {
       setSession(session);
       setUser(session?.user ?? null);
       
       if (session?.user) {
         supabase
           .from("profiles")
           .select("*")
           .eq("user_id", session.user.id)
           .maybeSingle()
           .then(({ data }) => {
             setProfile(data);
             setLoading(false);
           });
       } else {
<<<<<<< HEAD
         clearOtpSessionState();
=======
>>>>>>> d3b0dea0e894a87b4f42abd9e09c982def394129
         setLoading(false);
       }
     });
 
     return () => {
       subscription.unsubscribe();
     };
   }, []);
 
   const signOut = async () => {
<<<<<<< HEAD
     clearOtpSessionState(user?.id);
=======
>>>>>>> d3b0dea0e894a87b4f42abd9e09c982def394129
     await supabase.auth.signOut();
   };
 
   return { user, session, profile, loading, signOut };
<<<<<<< HEAD
 }
=======
 }
>>>>>>> d3b0dea0e894a87b4f42abd9e09c982def394129
