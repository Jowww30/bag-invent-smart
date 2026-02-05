 import { DashboardLayout } from "@/components/layout/DashboardLayout";
 import {
   LineChart,
   Line,
   XAxis,
   YAxis,
   CartesianGrid,
   Tooltip,
   ResponsiveContainer,
   Legend,
 } from "recharts";
 import {
   Brain,
   TrendingUp,
   AlertTriangle,
   Package,
   Lightbulb,
   Recycle,
   Clock,
   ShoppingCart,
   Calendar,
   DollarSign,
 } from "lucide-react";
 import { Button } from "@/components/ui/button";
 import { useState } from "react";
 import { cn } from "@/lib/utils";
 
 const forecastData = [
   { day: "Feb 5", predicted: 420, historical: 380 },
   { day: "Feb 6", predicted: 450, historical: 400 },
   { day: "Feb 7", predicted: 480, historical: 420 },
   { day: "Feb 8", predicted: 520, historical: 450 },
   { day: "Feb 9", predicted: 580, historical: 500 },
   { day: "Feb 10", predicted: 620, historical: 520 },
   { day: "Feb 11", predicted: 550, historical: 480 },
   { day: "Feb 12", predicted: 490, historical: 440 },
   { day: "Feb 13", predicted: 470, historical: 420 },
   { day: "Feb 14", predicted: 650, historical: 550 },
   { day: "Feb 15", predicted: 580, historical: 500 },
   { day: "Feb 16", predicted: 540, historical: 480 },
   { day: "Feb 17", predicted: 510, historical: 460 },
   { day: "Feb 18", predicted: 530, historical: 470 },
   { day: "Feb 19", predicted: 560, historical: 490 },
   { day: "Feb 20", predicted: 600, historical: 520 },
 ];
 
 const categories = ["All", "Dairy", "Produce", "Dry Goods", "Bakery", "Meat"];
 
 const wasteAlerts = [
   { product: "Fresh Milk 1L", expiry: "Feb 7", quantity: 15, urgency: "high" },
   { product: "Yogurt Cup", expiry: "Feb 8", quantity: 8, urgency: "high" },
   { product: "White Bread", expiry: "Feb 9", quantity: 12, urgency: "medium" },
   { product: "Tomatoes 1kg", expiry: "Feb 10", quantity: 20, urgency: "medium" },
 ];
 
 const aiInsights = [
   { type: "increase", text: "Dairy demand expected to rise 15% next week", icon: TrendingUp },
   { type: "overstock", text: "Rice inventory exceeds 30-day forecast by 40%", icon: Package },
   { type: "expiry", text: "18 items expiring within 5 days", icon: AlertTriangle },
 ];
 
 const recommendations = [
   { action: "Restock", product: "Fresh Milk 1L", reason: "Stock will deplete in 3 days", priority: "high" },
   { action: "Reduce", product: "Rice 5kg", reason: "Overstock detected, consider promotion", priority: "medium" },
   { action: "Promote", product: "Yogurt Cup", reason: "Slow-moving, expires in 5 days", priority: "high" },
   { action: "Bundle", product: "White Bread", reason: "Pair with butter for quick sale", priority: "medium" },
 ];
 
 const wasteTips = [
   { tip: "First-Expired-First-Out (FEFO)", description: "Always sell items closest to expiry first" },
   { tip: "Bundle Discounts", description: "Create combos with near-expiry items" },
   { tip: "Staff Meals", description: "Use expiring items for employee benefits" },
   { tip: "Local Partnerships", description: "Donate to food banks before expiry" },
 ];
 
 export default function Forecast() {
   const [selectedCategory, setSelectedCategory] = useState("All");
 
   return (
     <DashboardLayout>
       <div className="space-y-6">
         {/* Header */}
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
           <div>
             <h1 className="text-3xl font-bold text-foreground">AI Forecast</h1>
             <p className="text-muted-foreground mt-1">AI-powered demand predictions and insights</p>
           </div>
           <Button className="bg-primary hover:bg-primary/90 text-primary-foreground animate-pulse-glow">
             <Brain className="w-4 h-4 mr-2" />
             Generate New Forecast
           </Button>
         </div>
 
         {/* AI Insights Summary */}
         <div className="chart-container">
           <div className="flex items-center gap-3 mb-4">
             <div className="p-2 bg-primary/10 rounded-lg">
               <Brain className="w-5 h-5 text-primary" />
             </div>
             <h3 className="text-lg font-semibold text-foreground">AI Insights Summary</h3>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
             {aiInsights.map((insight, idx) => (
               <div key={idx} className="insight-card flex items-start gap-3">
                 <insight.icon
                   className={cn(
                     "w-5 h-5 mt-0.5",
                     insight.type === "increase" && "text-success",
                     insight.type === "overstock" && "text-warning",
                     insight.type === "expiry" && "text-destructive"
                   )}
                 />
                 <p className="text-sm text-foreground">{insight.text}</p>
               </div>
             ))}
           </div>
         </div>
 
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
           {/* Sales Trends Panel */}
           <div className="chart-container">
             <h3 className="text-lg font-semibold text-foreground mb-4">📈 Sales Trends</h3>
             <div className="space-y-4">
               <div className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                 <div className="flex items-center gap-2">
                   <TrendingUp className="w-4 h-4 text-success" />
                   <span className="text-sm text-muted-foreground">Weekly Growth</span>
                 </div>
                 <span className="text-lg font-bold text-success">+12.5%</span>
               </div>
               <div className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                 <div className="flex items-center gap-2">
                   <Clock className="w-4 h-4 text-chart-2" />
                   <span className="text-sm text-muted-foreground">Peak Hour</span>
                 </div>
                 <span className="text-lg font-bold text-foreground">2-4 PM</span>
               </div>
               <div className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                 <div className="flex items-center gap-2">
                   <Calendar className="w-4 h-4 text-chart-5" />
                   <span className="text-sm text-muted-foreground">Best Day</span>
                 </div>
                 <span className="text-lg font-bold text-foreground">Saturday</span>
               </div>
               <div className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                 <div className="flex items-center gap-2">
                   <ShoppingCart className="w-4 h-4 text-primary" />
                   <span className="text-sm text-muted-foreground">Avg Basket</span>
                 </div>
                 <span className="text-lg font-bold text-foreground">₱485</span>
               </div>
             </div>
           </div>
 
           {/* Waste Alerts */}
           <div className="chart-container lg:col-span-2">
             <div className="flex items-center gap-2 mb-4">
               <AlertTriangle className="w-5 h-5 text-warning" />
               <h3 className="text-lg font-semibold text-foreground">⚠️ Waste Alerts</h3>
             </div>
             <div className="space-y-3">
               {wasteAlerts.map((alert, idx) => (
                 <div
                   key={idx}
                   className={cn(
                     "flex items-center justify-between p-3 rounded-lg border",
                     alert.urgency === "high"
                       ? "bg-destructive/10 border-destructive/30"
                       : "bg-warning/10 border-warning/30"
                   )}
                 >
                   <div>
                     <p className="font-medium text-foreground">{alert.product}</p>
                     <p className="text-xs text-muted-foreground">
                       {alert.quantity} units • Expires {alert.expiry}
                     </p>
                   </div>
                   <span
                     className={cn(
                       "px-2 py-1 rounded text-xs font-medium",
                       alert.urgency === "high"
                         ? "bg-destructive text-destructive-foreground"
                         : "bg-warning text-warning-foreground"
                     )}
                   >
                     {alert.urgency === "high" ? "Urgent" : "Warning"}
                   </span>
                 </div>
               ))}
             </div>
           </div>
         </div>
 
         {/* 30-Day Forecast Chart */}
         <div className="chart-container">
           <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
             <h3 className="text-lg font-semibold text-foreground">📊 30-Day Demand Forecast</h3>
             <div className="flex flex-wrap gap-2">
               {categories.map((cat) => (
                 <button
                   key={cat}
                   onClick={() => setSelectedCategory(cat)}
                   className={cn(
                     "px-3 py-1.5 rounded-full text-sm font-medium transition-all",
                     selectedCategory === cat
                       ? "bg-primary text-primary-foreground"
                       : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                   )}
                 >
                   {cat}
                 </button>
               ))}
             </div>
           </div>
           <div className="h-[350px]">
             <ResponsiveContainer width="100%" height="100%">
               <LineChart data={forecastData}>
                 <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                 <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                 <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                 <Tooltip
                   contentStyle={{
                     backgroundColor: "hsl(var(--card))",
                     border: "1px solid hsl(var(--border))",
                     borderRadius: "8px",
                     color: "hsl(var(--foreground))",
                   }}
                 />
                 <Legend />
                 <Line
                   type="monotone"
                   dataKey="predicted"
                   name="Predicted Demand (AI)"
                   stroke="hsl(var(--primary))"
                   strokeWidth={3}
                   dot={{ fill: "hsl(var(--primary))", strokeWidth: 2 }}
                   activeDot={{ r: 6 }}
                 />
                 <Line
                   type="monotone"
                   dataKey="historical"
                   name="Historical Average"
                   stroke="hsl(var(--muted-foreground))"
                   strokeWidth={2}
                   strokeDasharray="5 5"
                   dot={{ fill: "hsl(var(--muted-foreground))", strokeWidth: 1 }}
                 />
               </LineChart>
             </ResponsiveContainer>
           </div>
         </div>
 
         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
           {/* AI Recommended Actions */}
           <div className="chart-container">
             <div className="flex items-center gap-2 mb-4">
               <Lightbulb className="w-5 h-5 text-warning" />
               <h3 className="text-lg font-semibold text-foreground">🤖 AI Recommended Actions</h3>
             </div>
             <div className="space-y-3">
               {recommendations.map((rec, idx) => (
                 <div key={idx} className="insight-card">
                   <div className="flex items-start justify-between">
                     <div>
                       <div className="flex items-center gap-2">
                         <span
                           className={cn(
                             "px-2 py-0.5 rounded text-xs font-bold",
                             rec.action === "Restock" && "bg-success/20 text-success",
                             rec.action === "Reduce" && "bg-warning/20 text-warning",
                             rec.action === "Promote" && "bg-chart-2/20 text-chart-2",
                             rec.action === "Bundle" && "bg-chart-5/20 text-chart-5"
                           )}
                         >
                           {rec.action}
                         </span>
                         <span className="font-medium text-foreground">{rec.product}</span>
                       </div>
                       <p className="text-sm text-muted-foreground mt-1">{rec.reason}</p>
                     </div>
                     <span
                       className={cn(
                         "text-xs px-2 py-1 rounded-full",
                         rec.priority === "high" ? "bg-destructive/20 text-destructive" : "bg-muted text-muted-foreground"
                       )}
                     >
                       {rec.priority}
                     </span>
                   </div>
                 </div>
               ))}
             </div>
           </div>
 
           {/* Waste Prevention Tips */}
           <div className="chart-container">
             <div className="flex items-center gap-2 mb-4">
               <Recycle className="w-5 h-5 text-success" />
               <h3 className="text-lg font-semibold text-foreground">♻️ Waste Prevention Tips</h3>
             </div>
             <div className="space-y-3">
               {wasteTips.map((item, idx) => (
                 <div key={idx} className="insight-card">
                   <p className="font-medium text-foreground">{item.tip}</p>
                   <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                 </div>
               ))}
             </div>
           </div>
         </div>
       </div>
     </DashboardLayout>
   );
 }