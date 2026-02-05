 import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
 import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
 import { Resend } from "https://esm.sh/resend@2.0.0";
 
 const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
 
 const corsHeaders = {
   "Access-Control-Allow-Origin": "*",
   "Access-Control-Allow-Headers":
     "authorization, x-client-info, apikey, content-type",
 };
 
 function generateOTP(): string {
   return Math.floor(100000 + Math.random() * 900000).toString();
 }
 
 serve(async (req: Request) => {
   if (req.method === "OPTIONS") {
     return new Response(null, { headers: corsHeaders });
   }
 
   try {
     const { email, userId } = await req.json();
 
     if (!email || !userId) {
       throw new Error("Email and userId are required");
     }
 
     const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
     const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
     const supabase = createClient(supabaseUrl, supabaseServiceKey);
 
     // Invalidate any existing OTP codes for this user
     await supabase
       .from("otp_codes")
       .update({ used: true })
       .eq("user_id", userId)
       .eq("used", false);
 
     // Generate new OTP
     const code = generateOTP();
     const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
 
     // Store OTP in database
     const { error: insertError } = await supabase.from("otp_codes").insert({
       user_id: userId,
       email: email,
       code: code,
       expires_at: expiresAt.toISOString(),
       used: false,
     });
 
     if (insertError) {
       throw new Error(`Failed to store OTP: ${insertError.message}`);
     }
 
     // Send OTP via Resend
     const emailResponse = await resend.emails.send({
       from: "BAG-INVENT <noreply@resend.dev>",
       to: [email],
       subject: "Your verification code",
       html: `
         <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
           <h1 style="color: #333;">Verification Code</h1>
           <p>Your verification code for BAG-INVENT is:</p>
           <div style="background: #f5f5f5; padding: 20px; text-align: center; margin: 20px 0;">
             <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #333;">${code}</span>
           </div>
           <p style="color: #666;">This code will expire in 10 minutes.</p>
           <p style="color: #666;">If you didn't request this code, please ignore this email.</p>
         </div>
       `,
     });
 
     console.log("OTP email sent successfully:", emailResponse);
 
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