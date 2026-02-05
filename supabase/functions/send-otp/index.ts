 import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
 import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
 
 const corsHeaders = {
   "Access-Control-Allow-Origin": "*",
   "Access-Control-Allow-Headers":
     "authorization, x-client-info, apikey, content-type",
 };
 
 function generateOTP(): string {
   return Math.floor(100000 + Math.random() * 900000).toString();
 }
 
 async function sendEmail(to: string, subject: string, html: string) {
   const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
   
   const response = await fetch("https://api.resend.com/emails", {
     method: "POST",
     headers: {
       "Authorization": `Bearer ${RESEND_API_KEY}`,
       "Content-Type": "application/json",
     },
     body: JSON.stringify({
       from: "BAG-INVENT <onboarding@resend.dev>",
       to: [to],
       subject,
       html,
     }),
   });
   
   if (!response.ok) {
     const error = await response.text();
     throw new Error(`Failed to send email: ${error}`);
   }
   
   return response.json();
 }
 
 serve(async (req: Request): Promise<Response> => {
   if (req.method === "OPTIONS") {
     return new Response(null, { headers: corsHeaders });
   }
 
   try {
     const { email, userId } = await req.json();
 
     if (!email || !userId) {
       throw new Error("Email and userId are required");
     }
 
     const supabaseAdmin = createClient(
       Deno.env.get("SUPABASE_URL") ?? "",
       Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
     );
 
     // Generate 6-digit OTP
     const code = generateOTP();
     const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
 
     // Delete any existing unused OTP codes for this user
     await supabaseAdmin
       .from("otp_codes")
       .delete()
       .eq("user_id", userId)
       .eq("used", false);
 
     // Insert new OTP code
     const { error: insertError } = await supabaseAdmin
       .from("otp_codes")
       .insert({
         user_id: userId,
         email: email,
         code: code,
         expires_at: expiresAt.toISOString(),
         used: false,
       });
 
     if (insertError) {
       console.error("Insert error:", insertError);
       throw new Error("Failed to create OTP code");
     }
 
     // Send email with OTP
     const emailResponse = await sendEmail(
       email,
       "Your Login Verification Code",
       `
         <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
           <h1 style="color: #333;">Login Verification</h1>
           <p>Your verification code is:</p>
           <div style="background: #f5f5f5; padding: 20px; text-align: center; margin: 20px 0;">
             <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #333;">${code}</span>
           </div>
           <p>This code will expire in 10 minutes.</p>
           <p>If you didn't request this code, please ignore this email.</p>
         </div>
       `
     );
 
     console.log("OTP email sent:", emailResponse);
 
     return new Response(
       JSON.stringify({ success: true, message: "OTP sent successfully" }),
       {
         status: 200,
         headers: { "Content-Type": "application/json", ...corsHeaders },
       }
     );
   } catch (error: any) {
     console.error("Error in send-otp function:", error);
     return new Response(
       JSON.stringify({ error: error.message }),
       {
         status: 500,
         headers: { "Content-Type": "application/json", ...corsHeaders },
       }
     );
   }
 });