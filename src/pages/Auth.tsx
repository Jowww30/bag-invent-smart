 import { useState, useEffect } from "react";
 import { Link, useNavigate } from "react-router-dom";
 import { Store, Eye, EyeOff, ArrowLeft, Loader2 } from "lucide-react";
 import { Button } from "@/components/ui/button";
 import { Input } from "@/components/ui/input";
 import { Label } from "@/components/ui/label";
 import { supabase } from "@/integrations/supabase/client";
 import { toast } from "sonner";
 import {
   InputOTP,
   InputOTPGroup,
   InputOTPSlot,
 } from "@/components/ui/input-otp";
 
 export default function Auth() {
   const navigate = useNavigate();
   const [isLoading, setIsLoading] = useState(false);
   const [showPassword, setShowPassword] = useState(false);
   const [step, setStep] = useState<"login" | "otp">("login");
   const [otpCode, setOtpCode] = useState("");
   const [pendingUser, setPendingUser] = useState<{ id: string; email: string } | null>(null);
   const [resendCooldown, setResendCooldown] = useState(0);
   const [formData, setFormData] = useState({
     email: "",
     password: "",
   });
 
   useEffect(() => {
     if (resendCooldown > 0) {
       const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
       return () => clearTimeout(timer);
     }
   }, [resendCooldown]);
 
   const handleSubmit = async (e: React.FormEvent) => {
     e.preventDefault();
     setIsLoading(true);
 
     try {
       const { data, error } = await supabase.auth.signInWithPassword({
         email: formData.email,
         password: formData.password,
       });
 
       if (error) throw error;
 
       // Store user info for OTP verification
       setPendingUser({ id: data.user.id, email: data.user.email! });
 
       // Send OTP
       const response = await fetch(
         `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-otp`,
         {
           method: "POST",
           headers: {
             "Content-Type": "application/json",
             Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
           },
           body: JSON.stringify({
             email: data.user.email,
             userId: data.user.id,
           }),
         }
       );
 
       const result = await response.json();
       if (!response.ok) throw new Error(result.error || "Failed to send OTP");
 
       // Sign out temporarily until OTP is verified
       await supabase.auth.signOut();
 
       toast.success("Verification code sent to your email");
       setStep("otp");
       setResendCooldown(60);
     } catch (error: any) {
       toast.error(error.message || "Failed to sign in");
     } finally {
       setIsLoading(false);
     }
   };
 
   const handleVerifyOTP = async () => {
     if (otpCode.length !== 6 || !pendingUser) return;
 
     setIsLoading(true);
     try {
       const response = await fetch(
         `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/verify-otp`,
         {
           method: "POST",
           headers: {
             "Content-Type": "application/json",
             Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
           },
           body: JSON.stringify({
             email: pendingUser.email,
             code: otpCode,
             userId: pendingUser.id,
           }),
         }
       );
 
       const result = await response.json();
       if (!response.ok || !result.success) {
         throw new Error(result.error || "Invalid verification code");
       }
 
       // Re-authenticate the user after successful OTP
       const { error } = await supabase.auth.signInWithPassword({
         email: formData.email,
         password: formData.password,
       });
 
       if (error) throw error;
 
       toast.success("Welcome back!");
       navigate("/");
     } catch (error: any) {
       toast.error(error.message || "Verification failed");
       setOtpCode("");
     } finally {
       setIsLoading(false);
     }
   };
 
   const handleResendOTP = async () => {
     if (resendCooldown > 0 || !pendingUser) return;
 
     setIsLoading(true);
     try {
       const response = await fetch(
         `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-otp`,
         {
           method: "POST",
           headers: {
             "Content-Type": "application/json",
             Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
           },
           body: JSON.stringify({
             email: pendingUser.email,
             userId: pendingUser.id,
           }),
         }
       );
 
       const result = await response.json();
       if (!response.ok) throw new Error(result.error || "Failed to resend OTP");
 
       toast.success("New verification code sent");
       setResendCooldown(60);
       setOtpCode("");
     } catch (error: any) {
       toast.error(error.message || "Failed to resend code");
     } finally {
       setIsLoading(false);
     }
   };
 
   const handleBackToLogin = () => {
     setStep("login");
     setOtpCode("");
     setPendingUser(null);
   };
 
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
 
       {/* Form */}
       <div className="w-full max-w-md bg-[#2a2a2a] rounded-lg p-8">
         {step === "login" ? (
           <form onSubmit={handleSubmit} className="space-y-5">
             <div className="space-y-2">
               <Label htmlFor="email" className="text-muted-foreground text-sm">Email</Label>
               <Input
                 id="email"
                 type="email"
                 value={formData.email}
                 onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                 className="bg-[#e5e5e5] border-0 text-[#1a1a1a] h-11"
                 required
               />
             </div>
 
             <div className="space-y-2">
               <Label htmlFor="password" className="text-muted-foreground text-sm">Password</Label>
               <div className="relative">
                 <Input
                   id="password"
                   type={showPassword ? "text" : "password"}
                   value={formData.password}
                   onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                   className="bg-[#e5e5e5] border-0 text-[#1a1a1a] h-11 pr-10"
                   required
                 />
                 <button
                   type="button"
                   onClick={() => setShowPassword(!showPassword)}
                   className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666]"
                 >
                   {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                 </button>
               </div>
             </div>
 
             <Button
               type="submit"
               disabled={isLoading}
               className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-11 font-medium"
             >
               {isLoading ? (
                 <>
                   <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                   Signing in...
                 </>
               ) : (
                 "Log in"
               )}
             </Button>
 
             <div className="flex justify-between mt-6">
               <Link to="/forgot-password" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                 Forgot password?
               </Link>
               <Link to="/signup" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                 Sign up
               </Link>
             </div>
           </form>
         ) : (
           <div className="space-y-6">
             <button
               onClick={handleBackToLogin}
               className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm"
             >
               <ArrowLeft className="w-4 h-4" />
               Back to login
             </button>
 
             <div className="text-center space-y-2">
               <h2 className="text-xl font-semibold text-foreground">Enter verification code</h2>
               <p className="text-sm text-muted-foreground">
                 We sent a 6-digit code to <span className="font-medium text-foreground">{pendingUser?.email}</span>
               </p>
             </div>
 
             <div className="flex justify-center">
               <InputOTP
                 maxLength={6}
                 value={otpCode}
                 onChange={setOtpCode}
                 onComplete={handleVerifyOTP}
               >
                 <InputOTPGroup>
                   <InputOTPSlot index={0} className="bg-[#e5e5e5] border-[#444] text-[#1a1a1a]" />
                   <InputOTPSlot index={1} className="bg-[#e5e5e5] border-[#444] text-[#1a1a1a]" />
                   <InputOTPSlot index={2} className="bg-[#e5e5e5] border-[#444] text-[#1a1a1a]" />
                   <InputOTPSlot index={3} className="bg-[#e5e5e5] border-[#444] text-[#1a1a1a]" />
                   <InputOTPSlot index={4} className="bg-[#e5e5e5] border-[#444] text-[#1a1a1a]" />
                   <InputOTPSlot index={5} className="bg-[#e5e5e5] border-[#444] text-[#1a1a1a]" />
                 </InputOTPGroup>
               </InputOTP>
             </div>
 
             <Button
               onClick={handleVerifyOTP}
               disabled={isLoading || otpCode.length !== 6}
               className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-11 font-medium"
             >
               {isLoading ? (
                 <>
                   <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                   Verifying...
                 </>
               ) : (
                 "Verify"
               )}
             </Button>
 
             <div className="text-center">
               <button
                 onClick={handleResendOTP}
                 disabled={resendCooldown > 0 || isLoading}
                 className="text-sm text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
               >
                 {resendCooldown > 0
                   ? `Resend code in ${resendCooldown}s`
                   : "Didn't receive a code? Resend"}
               </button>
             </div>
           </div>
         )}
       </div>
     </div>
   );
 }