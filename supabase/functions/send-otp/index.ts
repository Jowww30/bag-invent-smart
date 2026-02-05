 import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
 import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
 import { Resend } from "https://esm.sh/resend@2.0.0";
 
 const corsHeaders = {
   "Access-Control-Allow-Origin": "*",
   "Access-Control-Allow-Headers":
     "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
 };
 
 interface OTPRequest {
   email: string;
   user_id: string;
 }
 
 const handler = async (req: Request): Promise<Response> => {
   if (req.method === "OPTIONS") {
     return new Response(null, { headers: corsHeaders });
   }
 
   try {
     const { email, user_id }: OTPRequest = await req.json();
 
     if (!email || !user_id) {
       throw new Error("Email and user_id are required");
     }
 
     // Generate 6-digit OTP
     const otp = Math.floor(100000 + Math.random() * 900000).toString();
     
     // OTP expires in 10 minutes
     const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
 
     // Create Supabase client with service role
     const supabaseAdmin = createClient(
       Deno.env.get("SUPABASE_URL")!,
       Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
     );
 
     // Delete any existing unused OTP codes for this email
     await supabaseAdmin
       .from("otp_codes")
       .delete()
       .eq("email", email)
       .eq("used", false);
 
     // Insert new OTP code
     const { error: insertError } = await supabaseAdmin
       .from("otp_codes")
       .insert({
         user_id,
         email,
         code: otp,
         expires_at: expiresAt,
       });
 
     if (insertError) {
       console.error("Error inserting OTP:", insertError);
       throw new Error("Failed to generate OTP");
     }
 
     // Check if Resend API key is configured
     const resendApiKey = Deno.env.get("RESEND_API_KEY");
     
     if (resendApiKey) {
       // Send email via Resend
       const resend = new Resend(resendApiKey);
       
       await resend.emails.send({
         from: "BAG-INVENT <noreply@resend.dev>",
         to: [email],
         subject: "Your verification code",
         html: `
           <div style="font-family: sans-serif; max-width: 400px; margin: 0 auto; padding: 20px;">
             <h2 style="color: #333;">Verification Code</h2>
             <p>Your one-time verification code is:</p>
             <div style="background: #f5f5f5; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
               <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #333;">${otp}</span>
             </div>
             <p style="color: #666; font-size: 14px;">This code expires in 10 minutes.</p>
             <p style="color: #666; font-size: 14px;">If you didn't request this code, please ignore this email.</p>
           </div>
         `,
       });
     } else {
       // Log OTP for development (remove in production)
       console.log(`OTP for ${email}: ${otp}`);
     }
 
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
 };
 
 serve(handler);