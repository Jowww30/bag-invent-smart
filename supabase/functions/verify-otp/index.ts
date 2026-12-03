<<<<<<< HEAD
/// <reference path="../_shared/deno-globals.d.ts" />
/// <reference path="../_shared/supabase-imports.d.ts" />
import { createClient } from "npm:@supabase/supabase-js@2";
=======
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
>>>>>>> d3b0dea0e894a87b4f42abd9e09c982def394129

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

<<<<<<< HEAD
Deno.serve(async (req: Request) => {
=======
Deno.serve(async (req) => {
>>>>>>> d3b0dea0e894a87b4f42abd9e09c982def394129
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, code, userId } = await req.json();

    if (!email || !code || !userId) {
      return new Response(
        JSON.stringify({ error: "Email, code, and userId are required" }),
<<<<<<< HEAD
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
=======
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
>>>>>>> d3b0dea0e894a87b4f42abd9e09c982def394129
      );
    }

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
<<<<<<< HEAD
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

=======
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Find valid OTP
>>>>>>> d3b0dea0e894a87b4f42abd9e09c982def394129
    const { data: otpRecord, error: fetchError } = await supabaseAdmin
      .from("otp_codes")
      .select("*")
      .eq("user_id", userId)
      .eq("email", email)
      .eq("code", code)
      .eq("used", false)
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();

    if (fetchError || !otpRecord) {
<<<<<<< HEAD
      return new Response(JSON.stringify({ error: "Invalid or expired code" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { error: updateOtpError } = await supabaseAdmin
=======
      return new Response(
        JSON.stringify({ error: "Invalid or expired code" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Mark as used
    await supabaseAdmin
>>>>>>> d3b0dea0e894a87b4f42abd9e09c982def394129
      .from("otp_codes")
      .update({ used: true })
      .eq("id", otpRecord.id);

<<<<<<< HEAD
    if (updateOtpError) {
      console.error("OTP update error:", updateOtpError);
      return new Response(JSON.stringify({ error: "Failed to verify code" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { error: confirmError } = await supabaseAdmin.auth.admin.updateUserById(userId, {
      email_confirm: true,
    });

    if (confirmError) {
      console.error("User confirm error:", confirmError);
      return new Response(JSON.stringify({ error: "Failed to confirm account" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Error:", err);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
=======
    return new Response(
      JSON.stringify({ success: true }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Error:", err);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
>>>>>>> d3b0dea0e894a87b4f42abd9e09c982def394129
  }
});
