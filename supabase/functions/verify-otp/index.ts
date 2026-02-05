 import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
 import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
 
 const corsHeaders = {
   "Access-Control-Allow-Origin": "*",
   "Access-Control-Allow-Headers":
     "authorization, x-client-info, apikey, content-type",
 };
 
 serve(async (req: Request): Promise<Response> => {
   if (req.method === "OPTIONS") {
     return new Response(null, { headers: corsHeaders });
   }
 
   try {
     const { email, code, userId } = await req.json();
 
     if (!email || !code || !userId) {
       throw new Error("Email, code, and userId are required");
     }
 
     const supabaseAdmin = createClient(
       Deno.env.get("SUPABASE_URL") ?? "",
       Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
     );
 
     // Find valid OTP code
     const { data: otpRecord, error: fetchError } = await supabaseAdmin
       .from("otp_codes")
       .select("*")
       .eq("user_id", userId)
       .eq("email", email)
       .eq("code", code)
       .eq("used", false)
       .gt("expires_at", new Date().toISOString())
       .maybeSingle();
 
     if (fetchError) {
       console.error("Fetch error:", fetchError);
       throw new Error("Failed to verify OTP");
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
     await supabaseAdmin
       .from("otp_codes")
       .update({ used: true })
       .eq("id", otpRecord.id);
 
     // Clean up expired codes
     await supabaseAdmin.rpc("cleanup_expired_otp_codes");
 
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