 import { useState } from "react";
 import { Link, useNavigate } from "react-router-dom";
 import { Store, Eye, EyeOff } from "lucide-react";
 import { Button } from "@/components/ui/button";
 import { Input } from "@/components/ui/input";
 import { Label } from "@/components/ui/label";
 import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
 import { supabase } from "@/integrations/supabase/client";
 import { toast } from "sonner";
 
 type AuthStep = "login" | "otp";
 
 export default function Auth() {
   const navigate = useNavigate();
   const [isLoading, setIsLoading] = useState(false);
   const [showPassword, setShowPassword] = useState(false);
   const [step, setStep] = useState<AuthStep>("login");
   const [otpCode, setOtpCode] = useState("");
   const [pendingSession, setPendingSession] = useState<{ email: string; userId: string } | null>(null);
   const [formData, setFormData] = useState({
     email: "",
     password: "",
   });
 
   const handleLoginSubmit = async (e: React.FormEvent) => {
     e.preventDefault();
     setIsLoading(true);
 
     try {
       const { data, error } = await supabase.auth.signInWithPassword({
         email: formData.email,
         password: formData.password,
       });
 
       if (error) throw error;
 
       if (data.user) {
         // Sign out temporarily - user needs to verify OTP first
         await supabase.auth.signOut();
         
         // Send OTP
         const response = await supabase.functions.invoke("send-otp", {
           body: { email: formData.email, user_id: data.user.id },
         });
 
         if (response.error) {
           throw new Error("Failed to send verification code");
         }
 
         setPendingSession({ email: formData.email, userId: data.user.id });
         setStep("otp");
         toast.success("Verification code sent to your email");
       }
     } catch (error: any) {
       toast.error(error.message || "Failed to sign in");
     } finally {
       setIsLoading(false);
     }
   };
 
   const handleOTPSubmit = async (e: React.FormEvent) => {
     e.preventDefault();
     
     if (otpCode.length !== 6) {
       toast.error("Please enter a 6-digit code");
       return;
     }
 
     setIsLoading(true);
 
     try {
       // Verify OTP
       const response = await supabase.functions.invoke("verify-otp", {
         body: { email: pendingSession?.email, code: otpCode },
       });
 
       if (response.error || !response.data?.valid) {
         throw new Error(response.data?.error || "Invalid verification code");
       }
 
       // OTP verified, sign in again
       const { error } = await supabase.auth.signInWithPassword({
         email: formData.email,
         password: formData.password,
       });
 
       if (error) throw error;
 
       toast.success("Welcome back!");
       navigate("/");
     } catch (error: any) {
       toast.error(error.message || "Verification failed");
     } finally {
       setIsLoading(false);
     }
   };
 
   const handleResendOTP = async () => {
     if (!pendingSession) return;
     
     setIsLoading(true);
     try {
       const response = await supabase.functions.invoke("send-otp", {
         body: { email: pendingSession.email, user_id: pendingSession.userId },
       });
 
       if (response.error) {
         throw new Error("Failed to resend code");
       }
 
       toast.success("New verification code sent");
     } catch (error: any) {
       toast.error(error.message);
     } finally {
       setIsLoading(false);
     }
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
           <form onSubmit={handleLoginSubmit} className="space-y-5">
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
             {isLoading ? "Signing in..." : "Log in"}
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
           <form onSubmit={handleOTPSubmit} className="space-y-5">
             <div className="text-center mb-4">
               <h2 className="text-lg font-semibold text-foreground">Enter Verification Code</h2>
               <p className="text-sm text-muted-foreground mt-1">
                 We sent a 6-digit code to {pendingSession?.email}
               </p>
             </div>
 
             <div className="flex justify-center">
               <InputOTP
                 maxLength={6}
                 value={otpCode}
                 onChange={setOtpCode}
               >
                 <InputOTPGroup>
                   <InputOTPSlot index={0} className="bg-[#e5e5e5] border-muted text-[#1a1a1a]" />
                   <InputOTPSlot index={1} className="bg-[#e5e5e5] border-muted text-[#1a1a1a]" />
                   <InputOTPSlot index={2} className="bg-[#e5e5e5] border-muted text-[#1a1a1a]" />
                   <InputOTPSlot index={3} className="bg-[#e5e5e5] border-muted text-[#1a1a1a]" />
                   <InputOTPSlot index={4} className="bg-[#e5e5e5] border-muted text-[#1a1a1a]" />
                   <InputOTPSlot index={5} className="bg-[#e5e5e5] border-muted text-[#1a1a1a]" />
                 </InputOTPGroup>
               </InputOTP>
             </div>
 
             <Button
               type="submit"
               disabled={isLoading || otpCode.length !== 6}
               className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-11 font-medium"
             >
               {isLoading ? "Verifying..." : "Verify"}
             </Button>
 
             <div className="flex justify-between mt-4">
               <button
                 type="button"
                 onClick={() => {
                   setStep("login");
                   setOtpCode("");
                   setPendingSession(null);
                 }}
                 className="text-sm text-muted-foreground hover:text-foreground transition-colors"
               >
                 Back to login
               </button>
               <button
                 type="button"
                 onClick={handleResendOTP}
                 disabled={isLoading}
                 className="text-sm text-muted-foreground hover:text-foreground transition-colors"
               >
                 Resend code
               </button>
             </div>
           </form>
         )}
       </div>
     </div>
   );
 }