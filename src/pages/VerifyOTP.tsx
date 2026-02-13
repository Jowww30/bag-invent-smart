import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export default function VerifyOTP() {
  const navigate = useNavigate();
  const location = useLocation();
  const [code, setCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const email = location.state?.email;
  const userId = location.state?.userId;

  useEffect(() => {
    if (!email || !userId) {
      navigate("/auth", { replace: true });
    }
  }, [email, userId, navigate]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleVerify = async () => {
    if (code.length !== 6) {
      toast.error("Please enter the full 6-digit code");
      return;
    }

    setIsVerifying(true);
    try {
      const { data, error } = await supabase.functions.invoke("verify-otp", {
        body: { email, code, userId },
      });

      if (error || !data?.success) {
        toast.error(data?.error || "Invalid or expired code");
        return;
      }

      toast.success("Verified successfully!");
      sessionStorage.setItem(`otp_verified_${userId}`, "true");
      navigate("/", { replace: true });
    } catch {
      toast.error("Verification failed. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    setIsResending(true);
    try {
      const { data, error } = await supabase.functions.invoke("send-otp", {
        body: { email, userId },
      });

      if (error || !data?.success) {
        toast.error("Failed to resend code");
        return;
      }

      toast.success("New code sent to your email");
      setCode("");
      setCountdown(60);
    } catch {
      toast.error("Failed to resend code");
    } finally {
      setIsResending(false);
    }
  };

  if (!email || !userId) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
          <Store className="w-7 h-7 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-primary">BAG-INVENT</h1>
          <p className="text-xs text-muted-foreground">AI-Powered</p>
          <p className="text-xs text-muted-foreground">Inventory Management</p>
        </div>
      </div>

      <div className="w-full max-w-md bg-[#2a2a2a] rounded-lg p-8">
        <div className="text-center mb-6">
          <h2 className="text-lg font-semibold text-foreground mb-2">Verify Your Identity</h2>
          <p className="text-sm text-muted-foreground">
            We sent a 6-digit code to <span className="text-foreground font-medium">{email}</span>
          </p>
        </div>

        <div className="flex justify-center mb-6">
          <InputOTP maxLength={6} value={code} onChange={setCode}>
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
        </div>

        <Button
          onClick={handleVerify}
          disabled={isVerifying || code.length !== 6}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-11 font-medium"
        >
          {isVerifying ? "Verifying..." : "Verify"}
        </Button>

        <div className="text-center mt-4">
          <button
            onClick={handleResend}
            disabled={isResending || countdown > 0}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
          >
            {countdown > 0 ? `Resend code in ${countdown}s` : "Resend code"}
          </button>
        </div>
      </div>
    </div>
  );
}
