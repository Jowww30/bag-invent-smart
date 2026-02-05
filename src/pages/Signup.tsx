 import { useState } from "react";
 import { Link, useNavigate } from "react-router-dom";
 import { Store, Eye, EyeOff, ArrowLeft } from "lucide-react";
 import { Button } from "@/components/ui/button";
 import { Input } from "@/components/ui/input";
 import { Label } from "@/components/ui/label";
 import { supabase } from "@/integrations/supabase/client";
 import { toast } from "sonner";
 
 type Step = 1 | 2;
 
 export default function Signup() {
   const navigate = useNavigate();
   const [step, setStep] = useState<Step>(1);
   const [isLoading, setIsLoading] = useState(false);
   const [showPassword, setShowPassword] = useState(false);
   const [showConfirmPassword, setShowConfirmPassword] = useState(false);
   
   const [formData, setFormData] = useState({
     companyName: "",
     email: "",
     password: "",
     confirmPassword: "",
     phoneNumber: "",
     firstName: "",
     lastName: "",
   });
 
   const handleStep1Submit = (e: React.FormEvent) => {
     e.preventDefault();
     
     if (formData.password !== formData.confirmPassword) {
       toast.error("Passwords do not match");
       return;
     }
     
     if (formData.password.length < 6) {
       toast.error("Password must be at least 6 characters");
       return;
     }
     
     setStep(2);
   };
 
   const handleStep2Submit = async (e: React.FormEvent) => {
     e.preventDefault();
     setIsLoading(true);
 
     try {
       // Sign up the user
       const { data: authData, error: authError } = await supabase.auth.signUp({
         email: formData.email,
         password: formData.password,
         options: {
           emailRedirectTo: window.location.origin,
         },
       });
 
       if (authError) throw authError;
 
       if (authData.user) {
         // Create profile with company info
         const { error: profileError } = await supabase.from("profiles").insert({
           user_id: authData.user.id,
           company_name: formData.companyName,
           first_name: formData.firstName,
           last_name: formData.lastName,
           phone_number: formData.phoneNumber,
         });
 
         if (profileError) throw profileError;
       }
 
       toast.success("Account created! Please check your email to verify your account.");
       navigate("/auth");
     } catch (error: any) {
       toast.error(error.message || "Failed to create account");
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
         {step === 1 ? (
           <form onSubmit={handleStep1Submit} className="space-y-4">
             <div className="space-y-2">
               <Label htmlFor="companyName" className="text-muted-foreground text-sm">Company Name</Label>
               <Input
                 id="companyName"
                 type="text"
                 value={formData.companyName}
                 onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                 className="bg-[#e5e5e5] border-0 text-[#1a1a1a] h-11"
                 required
               />
             </div>
 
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
 
             <div className="space-y-2">
               <Label htmlFor="confirmPassword" className="text-muted-foreground text-sm">Confirm Password</Label>
               <div className="relative">
                 <Input
                   id="confirmPassword"
                   type={showConfirmPassword ? "text" : "password"}
                   value={formData.confirmPassword}
                   onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                   className="bg-[#e5e5e5] border-0 text-[#1a1a1a] h-11 pr-10"
                   required
                 />
                 <button
                   type="button"
                   onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                   className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666]"
                 >
                   {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                 </button>
               </div>
             </div>
 
             <div className="space-y-2">
               <Label htmlFor="phoneNumber" className="text-muted-foreground text-sm">Phone Number</Label>
               <Input
                 id="phoneNumber"
                 type="tel"
                 value={formData.phoneNumber}
                 onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                 className="bg-[#e5e5e5] border-0 text-[#1a1a1a] h-11"
               />
             </div>
 
             <Button
               type="submit"
               className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-11 font-medium mt-2"
             >
               Sign up
             </Button>
 
             <div className="text-center mt-4">
               <Link to="/auth" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                 Already have an account? Log in
               </Link>
             </div>
           </form>
         ) : (
           <form onSubmit={handleStep2Submit} className="space-y-4">
             <button
               type="button"
               onClick={() => setStep(1)}
               className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4"
             >
               <ArrowLeft className="w-4 h-4" />
               Back
             </button>
 
             <div className="grid grid-cols-2 gap-4">
               <div className="space-y-2">
                 <Label htmlFor="firstName" className="text-muted-foreground text-sm">First Name</Label>
                 <Input
                   id="firstName"
                   type="text"
                   value={formData.firstName}
                   onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                   className="bg-[#e5e5e5] border-0 text-[#1a1a1a] h-11"
                   required
                 />
               </div>
               <div className="space-y-2">
                 <Label htmlFor="lastName" className="text-muted-foreground text-sm">Last Name</Label>
                 <Input
                   id="lastName"
                   type="text"
                   value={formData.lastName}
                   onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                   className="bg-[#e5e5e5] border-0 text-[#1a1a1a] h-11"
                   required
                 />
               </div>
             </div>
 
             <div className="space-y-2">
               <Label className="text-muted-foreground text-sm">Email</Label>
               <Input
                 type="email"
                 value={formData.email}
                 disabled
                 className="bg-[#3a3a3a] border-0 text-muted-foreground h-11"
               />
             </div>
 
             <div className="space-y-2">
               <Label className="text-muted-foreground text-sm">Password</Label>
               <Input
                 type="password"
                 value="••••••••"
                 disabled
                 className="bg-[#3a3a3a] border-0 text-muted-foreground h-11"
               />
             </div>
 
             <div className="space-y-2">
               <Label className="text-muted-foreground text-sm">Confirm Password</Label>
               <Input
                 type="password"
                 value="••••••••"
                 disabled
                 className="bg-[#3a3a3a] border-0 text-muted-foreground h-11"
               />
             </div>
 
             <div className="space-y-2">
               <Label className="text-muted-foreground text-sm">Phone Number</Label>
               <Input
                 type="tel"
                 value={formData.phoneNumber}
                 disabled
                 className="bg-[#3a3a3a] border-0 text-muted-foreground h-11"
               />
             </div>
 
             <Button
               type="submit"
               disabled={isLoading}
               className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-11 font-medium mt-2"
             >
               {isLoading ? "Creating account..." : "Proceed"}
             </Button>
           </form>
         )}
       </div>
     </div>
   );
 }