 import { DashboardLayout } from "@/components/layout/DashboardLayout";
 import {
   LineChart,
   Line,
   BarChart,
   Bar,
   XAxis,
   YAxis,
   CartesianGrid,
   Tooltip,
   ResponsiveContainer,
   PieChart,
   Pie,
   Cell,
 } from "recharts";
 
 const salesData = [
   { day: "Mon", sales: 4200 },
   { day: "Tue", sales: 3800 },
   { day: "Wed", sales: 5100 },
   { day: "Thu", sales: 4600 },
   { day: "Fri", sales: 6200 },
   { day: "Sat", sales: 7500 },
   { day: "Sun", sales: 5800 },
 ];
 
 const inventoryMovement = [
   { month: "Jan", incoming: 850, outgoing: 720 },
   { month: "Feb", incoming: 920, outgoing: 890 },
   { month: "Mar", incoming: 780, outgoing: 850 },
   { month: "Apr", incoming: 1100, outgoing: 980 },
 ];
 
 const stockAging = [
   { name: "Fresh (< 7 days)", value: 45, color: "hsl(var(--success))" },
   { name: "Normal (7-30 days)", value: 30, color: "hsl(var(--chart-2))" },
   { name: "Aging (30-60 days)", value: 15, color: "hsl(var(--warning))" },
   { name: "Old (> 60 days)", value: 10, color: "hsl(var(--destructive))" },
 ];
 
 export default function Reports() {
   return (
     <DashboardLayout>
       <div className="space-y-6">
         {/* Header */}
         <div>
           <h1 className="text-3xl font-bold text-foreground">Reports</h1>
           <p className="text-muted-foreground mt-1">Analyze your business performance</p>
         </div>
 
         {/* Charts Grid */}
         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
           {/* Weekly Sales */}
           <div className="chart-container">
             <h3 className="text-lg font-semibold text-foreground mb-4">Weekly Sales</h3>
             <div className="h-[300px]">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={salesData}>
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
                     formatter={(value: number) => [`₱${value.toLocaleString()}`, "Sales"]}
                   />
                   <Bar dataKey="sales" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                 </BarChart>
               </ResponsiveContainer>
             </div>
           </div>
 
           {/* Inventory Movement */}
           <div className="chart-container">
             <h3 className="text-lg font-semibold text-foreground mb-4">Inventory Movement</h3>
             <div className="h-[300px]">
               <ResponsiveContainer width="100%" height="100%">
                 <LineChart data={inventoryMovement}>
                   <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                   <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                   <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                   <Tooltip
                     contentStyle={{
                       backgroundColor: "hsl(var(--card))",
                       border: "1px solid hsl(var(--border))",
                       borderRadius: "8px",
                       color: "hsl(var(--foreground))",
                     }}
                   />
                   <Line
                     type="monotone"
                     dataKey="incoming"
                     stroke="hsl(var(--success))"
                     strokeWidth={2}
                     dot={{ fill: "hsl(var(--success))" }}
                   />
                   <Line
                     type="monotone"
                     dataKey="outgoing"
                     stroke="hsl(var(--chart-2))"
                     strokeWidth={2}
                     dot={{ fill: "hsl(var(--chart-2))" }}
                   />
                 </LineChart>
               </ResponsiveContainer>
             </div>
             <div className="flex justify-center gap-6 mt-4">
               <div className="flex items-center gap-2">
                 <div className="w-3 h-3 rounded-full bg-success" />
                 <span className="text-sm text-muted-foreground">Incoming</span>
               </div>
               <div className="flex items-center gap-2">
                 <div className="w-3 h-3 rounded-full bg-chart-2" />
                 <span className="text-sm text-muted-foreground">Outgoing</span>
               </div>
             </div>
           </div>
 
           {/* Stock Aging */}
           <div className="chart-container lg:col-span-2">
             <h3 className="text-lg font-semibold text-foreground mb-4">Stock Aging Distribution</h3>
             <div className="flex flex-col lg:flex-row items-center gap-8">
               <div className="h-[250px] w-full lg:w-1/2">
                 <ResponsiveContainer width="100%" height="100%">
                   <PieChart>
                     <Pie
                       data={stockAging}
                       cx="50%"
                       cy="50%"
                       innerRadius={60}
                       outerRadius={100}
                       paddingAngle={2}
                       dataKey="value"
                     >
                       {stockAging.map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={entry.color} />
                       ))}
                     </Pie>
                     <Tooltip
                       contentStyle={{
                         backgroundColor: "hsl(var(--card))",
                         border: "1px solid hsl(var(--border))",
                         borderRadius: "8px",
                         color: "hsl(var(--foreground))",
                       }}
                       formatter={(value: number) => [`${value}%`, "Stock"]}
                     />
                   </PieChart>
                 </ResponsiveContainer>
               </div>
               <div className="flex flex-col gap-3">
                 {stockAging.map((item) => (
                   <div key={item.name} className="flex items-center gap-3">
                     <div
                       className="w-4 h-4 rounded"
                       style={{ backgroundColor: item.color }}
                     />
                     <span className="text-sm text-foreground">{item.name}</span>
                     <span className="text-sm text-muted-foreground ml-auto">{item.value}%</span>
                   </div>
                 ))}
               </div>
             </div>
           </div>
         </div>
       </div>
     </DashboardLayout>
   );
 }