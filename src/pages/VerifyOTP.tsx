 import { useState, useEffect } from "react";
 import { useNavigate, useLocation } from "react-router-dom";
 import { Store, ArrowLeft } from "lucide-react";
 import { Button } from "@/components/ui/button";
 import { supabase } from "@/integrations/supabase/client";
 import { toast } from "sonner";
 import {
   InputOTP,
   InputOTPGroup,
   InputOTPSlot,
 } from "@/components/ui/input-otp";
 
 export default function VerifyOTP() {
   const navigate = useNavigate();
   const location = useLocation();
   const [isLoading, setIsLoading] = useState(false);
   const [isResending, setIsResending] = useState(false);
   const [otp, setOtp] = useState("");
   const [countdown, setCountdown] = useState(0);
 
   const email = location.state?.email;
   const userId = location.state?.userId;
 
   useEffect(() => {
     if (!email || !userId) {
       navigate("/auth");
     }
   }, [email, userId, navigate]);
 
   useEffect(() => {
     if (countdown > 0) {
       const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
       return () => clearTimeout(timer);
     }
   }, [countdown]);
 
   const handleVerify = async () => {
     if (otp.length !== 6) {
       toast.error("Please enter a valid 6-digit code");
       return;
     }
 
     setIsLoading(true);
 
     try {
       const { data, error } = await supabase.functions.invoke("verify-otp", {
         body: { email, code: otp, userId },
       });
 
       if (error) throw error;
 
       if (data.success) {
         toast.success("Login successful!");
         navigate("/");
       } else {
         toast.error(data.error || "Invalid code");
         setOtp("");
       }
     } catch (error: any) {
       toast.error(error.message || "Verification failed");
       setOtp("");
     } finally {
       setIsLoading(false);
     }
   };
 
   const handleResend = async () => {
     setIsResending(true);
 
     try {
       const { error } = await supabase.functions.invoke("send-otp", {
         body: { email, userId },
       });
 
       if (error) throw error;
 
       toast.success("New code sent to your email");
       setCountdown(60);
       setOtp("");
     } catch (error: any) {
       toast.error(error.message || "Failed to resend code");
     } finally {
       setIsResending(false);
     }
   };
 
   useEffect(() => {
     if (otp.length === 6) {
       handleVerify();
     }
   }, [otp]);
 
   return (
     <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
       {/* Logo */}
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
 
       {/* OTP Form */}
       <div className="w-full max-w-md bg-[#2a2a2a] rounded-lg p-8">
         <button
           type="button"
           onClick={() => navigate("/auth")}
           className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6"
         >
           <ArrowLeft className="w-4 h-4" />
           Back to login
         </button>
 
         <div className="text-center mb-6">
           <h2 className="text-xl font-semibold text-foreground mb-2">
             Verify your identity
           </h2>
           <p className="text-sm text-muted-foreground">
             We sent a 6-digit code to{" "}
             <span className="text-foreground font-medium">{email}</span>
           </p>
         </div>
 
         <div className="flex justify-center mb-6">
           <InputOTP
             maxLength={6}
             value={otp}
             onChange={setOtp}
             disabled={isLoading}
           >
             <InputOTPGroup>
               <InputOTPSlot index={0} className="bg-[#e5e5e5] text-[#1a1a1a] border-0" />
               <InputOTPSlot index={1} className="bg-[#e5e5e5] text-[#1a1a1a] border-0" />
               <InputOTPSlot index={2} className="bg-[#e5e5e5] text-[#1a1a1a] border-0" />
               <InputOTPSlot index={3} className="bg-[#e5e5e5] text-[#1a1a1a] border-0" />
               <InputOTPSlot index={4} className="bg-[#e5e5e5] text-[#1a1a1a] border-0" />
               <InputOTPSlot index={5} className="bg-[#e5e5e5] text-[#1a1a1a] border-0" />
             </InputOTPGroup>
           </InputOTP>
         </div>
 
         <Button
           onClick={handleVerify}
           disabled={isLoading || otp.length !== 6}
           className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-11 font-medium"
         >
           {isLoading ? "Verifying..." : "Verify Code"}
         </Button>
 
         <div className="text-center mt-6">
           {countdown > 0 ? (
             <p className="text-sm text-muted-foreground">
               Resend code in {countdown}s
             </p>
           ) : (
             <button
               type="button"
               onClick={handleResend}
               disabled={isResending}
               className="text-sm text-muted-foreground hover:text-foreground transition-colors"
             >
               {isResending ? "Sending..." : "Didn't receive a code? Resend"}
             </button>
           )}
         </div>
       </div>
     </div>
   );
 }