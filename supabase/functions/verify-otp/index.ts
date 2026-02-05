 import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
 import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
 
 const corsHeaders = {
   "Access-Control-Allow-Origin": "*",
   "Access-Control-Allow-Headers":
     "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
 };
 
 interface VerifyOTPRequest {
   email: string;
   code: string;
 }
 
 const handler = async (req: Request): Promise<Response> => {
   if (req.method === "OPTIONS") {
     return new Response(null, { headers: corsHeaders });
   }
 
   try {
     const { email, code }: VerifyOTPRequest = await req.json();
 
     if (!email || !code) {
       throw new Error("Email and code are required");
     }
 
     // Create Supabase client with service role
     const supabaseAdmin = createClient(
       Deno.env.get("SUPABASE_URL")!,
       Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
     );
 
     // Find valid OTP
     const { data: otpRecord, error: fetchError } = await supabaseAdmin
       .from("otp_codes")
       .select("*")
       .eq("email", email)
       .eq("code", code)
       .eq("used", false)
       .gt("expires_at", new Date().toISOString())
       .single();
 
     if (fetchError || !otpRecord) {
       return new Response(
         JSON.stringify({ valid: false, error: "Invalid or expired code" }),
         {
           status: 400,
           headers: { "Content-Type": "application/json", ...corsHeaders },
         }
       );
     }
 
     // Mark OTP as used
     await supabaseAdmin
       .from("otp_codes")
       .update({ used: true })
       .eq("id", otpRecord.id);
 
     return new Response(
       JSON.stringify({ valid: true, user_id: otpRecord.user_id }),
       {
         status: 200,
         headers: { "Content-Type": "application/json", ...corsHeaders },
       }
     );
   } catch (error: any) {
     console.error("Error in verify-otp function:", error);
     return new Response(
       JSON.stringify({ error: error.message }),
       {
         status: 500,
         headers: { "Content-Type": "application/json", ...corsHeaders },
       }
     );
   }
 };
 
 serve(handler);