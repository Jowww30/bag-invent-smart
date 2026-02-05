 import { useState } from "react";
 import { Link, useNavigate, useLocation } from "react-router-dom";
 import { Store, Eye, EyeOff } from "lucide-react";
 import { Button } from "@/components/ui/button";
 import { Input } from "@/components/ui/input";
 import { Label } from "@/components/ui/label";
 import { supabase } from "@/integrations/supabase/client";
 import { toast } from "sonner";
 
 export default function Auth() {
   const navigate = useNavigate();
   const location = useLocation();
   const [isLoading, setIsLoading] = useState(false);
   const [showPassword, setShowPassword] = useState(false);
   const [formData, setFormData] = useState({
     email: "",
     password: "",
   });
 
   // Check if user came back from OTP and should skip it
   const skipOTP = location.state?.skipOTP;
 
   const handleSubmit = async (e: React.FormEvent) => {
     e.preventDefault();
     setIsLoading(true);
 
     try {
       const { data, error } = await supabase.auth.signInWithPassword({
         email: formData.email,
         password: formData.password,
       });
 
       if (error) throw error;
 
       if (skipOTP) {
         toast.success("Welcome back!");
         navigate("/");
         return;
       }
 
       // Send OTP for verification
       const { error: otpError } = await supabase.functions.invoke("send-otp", {
         body: { email: formData.email, userId: data.user.id },
       });
 
       if (otpError) {
         console.error("OTP error:", otpError);
         // If OTP fails, still allow login but log the error
         toast.success("Welcome back!");
         navigate("/");
         return;
       }
 
       toast.success("Verification code sent to your email");
       navigate("/verify-otp", {
         state: { email: formData.email, userId: data.user.id },
       });
     } catch (error: any) {
       toast.error(error.message || "Failed to sign in");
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
             {isLoading ? "Signing in..." : "Log in"}
           </Button>
         </form>
 
         <div className="flex justify-between mt-6">
           <Link to="/forgot-password" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
             Forgot password?
           </Link>
           <Link to="/signup" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
             Sign up
           </Link>
         </div>
       </div>
     </div>
   );
 }