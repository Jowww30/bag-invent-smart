 import { Link, useLocation } from "react-router-dom";
 import {
   LayoutDashboard,
   Package,
   Receipt,
   BarChart3,
   Brain,
   ChevronLeft,
   ChevronRight,
 } from "lucide-react";
 import { useState } from "react";
 import { cn } from "@/lib/utils";
 
 const navItems = [
   { name: "Dashboard", path: "/", icon: LayoutDashboard },
   { name: "Inventory", path: "/inventory", icon: Package },
   { name: "Transactions", path: "/transactions", icon: Receipt },
   { name: "Reports", path: "/reports", icon: BarChart3 },
   { name: "Forecast", path: "/forecast", icon: Brain },
 ];
 
 export function Sidebar() {
   const location = useLocation();
   const [collapsed, setCollapsed] = useState(false);
 
   return (
     <aside
       className={cn(
         "fixed left-0 top-0 h-screen bg-sidebar border-r border-sidebar-border flex flex-col transition-all duration-300 z-50",
         collapsed ? "w-16" : "w-64"
       )}
     >
       {/* Logo */}
       <div className="p-4 border-b border-sidebar-border">
         <div className="flex items-center gap-3">
           <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
             <Package className="w-6 h-6 text-primary-foreground" />
           </div>
           {!collapsed && (
             <div className="animate-fade-in">
               <h1 className="text-foreground font-bold text-lg tracking-tight">BAG-INVENT</h1>
               <p className="text-xs text-muted-foreground">Inventory Management</p>
             </div>
           )}
         </div>
       </div>
 
       {/* Navigation */}
       <nav className="flex-1 p-3 space-y-1">
         {navItems.map((item) => {
           const isActive = location.pathname === item.path;
           const Icon = item.icon;
           
           return (
             <Link
               key={item.path}
               to={item.path}
               className={cn(
                 "nav-item",
                 isActive && "nav-item-active"
               )}
             >
               <Icon className="w-5 h-5 flex-shrink-0" />
               {!collapsed && (
                 <span className="font-medium animate-fade-in">{item.name}</span>
               )}
             </Link>
           );
         })}
       </nav>
 
       {/* Collapse Button */}
       <div className="p-3 border-t border-sidebar-border">
         <button
           onClick={() => setCollapsed(!collapsed)}
           className="nav-item w-full justify-center"
         >
           {collapsed ? (
             <ChevronRight className="w-5 h-5" />
           ) : (
             <>
               <ChevronLeft className="w-5 h-5" />
               <span className="font-medium">Collapse</span>
             </>
           )}
         </button>
       </div>
     </aside>
   );
 }