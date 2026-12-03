<<<<<<< HEAD
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon?: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  badgeText?: string;
  variant?: "default" | "warning" | "danger" | "success";
  onClick?: () => void;
}

const badgeStyles = {
  default: "bg-[#d7f6e3] text-[#2f7b54]",
  warning: "bg-[#fff2ab] text-[#8a6b08]",
  danger: "bg-[#ffd9d9] text-primary",
  success: "bg-[#d7f6e3] text-[#2f7b54]",
};

const iconStyles = {
  default: "bg-white/70 text-[#717171]",
  warning: "bg-white/70 text-[#8a6b08]",
  danger: "bg-white/70 text-primary",
  success: "bg-white/70 text-[#2f7b54]",
};

export function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  badgeText,
  variant = "default",
  onClick,
}: StatCardProps) {
  const resolvedBadge =
    badgeText ??
    (trend
      ? `${trend.isPositive ? "+" : "-"}${Math.abs(trend.value)}% from last month`
      : undefined);

  return (
    <div
      className={cn(
        "stat-card space-y-4",
        onClick && "cursor-pointer transition-transform duration-200 hover:-translate-y-0.5",
      )}
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-sm text-[#373737]">{title}</p>
          <p className="text-[2rem] font-medium leading-none text-[#171717]">{value}</p>
        </div>
        {Icon ? (
          <div className={cn("rounded-full p-2", iconStyles[variant])}>
            <Icon className="h-4 w-4" />
          </div>
        ) : null}
      </div>

      {resolvedBadge ? (
        <span className={cn("soft-badge", badgeStyles[variant])}>{resolvedBadge}</span>
      ) : null}
    </div>
  );
}
=======
 import { LucideIcon } from "lucide-react";
 import { cn } from "@/lib/utils";
 
 interface StatCardProps {
   title: string;
   value: string | number;
   icon: LucideIcon;
   trend?: {
     value: number;
     isPositive: boolean;
   };
   variant?: "default" | "warning" | "danger" | "success";
 }
 
 export function StatCard({ title, value, icon: Icon, trend, variant = "default" }: StatCardProps) {
   const iconColors = {
     default: "bg-primary/10 text-primary",
     warning: "bg-warning/10 text-warning",
     danger: "bg-destructive/10 text-destructive",
     success: "bg-success/10 text-success",
   };
 
   return (
     <div className="stat-card animate-fade-in">
       <div className="flex items-start justify-between">
         <div>
           <p className="text-sm text-muted-foreground font-medium">{title}</p>
           <p className="text-3xl font-bold text-foreground mt-1">{value}</p>
           {trend && (
             <p
               className={cn(
                 "text-xs mt-2 font-medium",
                 trend.isPositive ? "text-success" : "text-destructive"
               )}
             >
               {trend.isPositive ? "↑" : "↓"} {Math.abs(trend.value)}% from last week
             </p>
           )}
         </div>
         <div className={cn("p-3 rounded-lg", iconColors[variant])}>
           <Icon className="w-6 h-6" />
         </div>
       </div>
     </div>
   );
 }
>>>>>>> d3b0dea0e894a87b4f42abd9e09c982def394129
