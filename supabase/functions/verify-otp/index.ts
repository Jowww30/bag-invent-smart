 import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
 import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
 
 const corsHeaders = {
   "Access-Control-Allow-Origin": "*",
   "Access-Control-Allow-Headers":
     "authorization, x-client-info, apikey, content-type",
 };
 
 serve(async (req: Request) => {
   if (req.method === "OPTIONS") {
     return new Response(null, { headers: corsHeaders });
   }
 
   try {
     const { email, code, userId } = await req.json();
 
     if (!email || !code || !userId) {
       throw new Error("Email, code, and userId are required");
     }
 
     const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
     const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
     const supabase = createClient(supabaseUrl, supabaseServiceKey);
 
     // Find valid OTP
     const { data: otpRecord, error: fetchError } = await supabase
       .from("otp_codes")
       .select("*")
       .eq("user_id", userId)
       .eq("email", email)
       .eq("code", code)
       .eq("used", false)
       .gt("expires_at", new Date().toISOString())
       .maybeSingle();
 
     if (fetchError) {
       throw new Error(`Failed to verify OTP: ${fetchError.message}`);
     }
 
     if (!otpRecord) {
       return new Response(
         JSON.stringify({ success: false, error: "Invalid or expired code" }),
         {
           status: 400,
           headers: { "Content-Type": "application/json", ...corsHeaders },
         }
       );
     }
 
     // Mark OTP as used
     await supabase
       .from("otp_codes")
       .update({ used: true })
       .eq("id", otpRecord.id);
 
     return new Response(
       JSON.stringify({ success: true, message: "OTP verified successfully" }),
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
 });