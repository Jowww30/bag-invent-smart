 import {
   BarChart,
   Bar,
   XAxis,
   YAxis,
   CartesianGrid,
   Tooltip,
   ResponsiveContainer,
   Cell,
 } from "recharts";
 
 const data = [
   { name: "Fresh Milk", sales: 450 },
   { name: "White Bread", sales: 380 },
   { name: "Eggs (Dozen)", sales: 320 },
   { name: "Rice 5kg", sales: 280 },
   { name: "Cooking Oil", sales: 250 },
   { name: "Sugar 1kg", sales: 220 },
   { name: "Chicken", sales: 200 },
 ];
 
 export function TopSellingChart() {
   return (
     <div className="chart-container animate-fade-in">
       <h3 className="text-lg font-semibold text-foreground mb-4">Top Selling Products</h3>
       <div className="h-[300px]">
         <ResponsiveContainer width="100%" height="100%">
           <BarChart data={data} layout="vertical" margin={{ left: 80, right: 20 }}>
             <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={true} vertical={false} />
             <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
             <YAxis
               type="category"
               dataKey="name"
               stroke="hsl(var(--muted-foreground))"
               fontSize={12}
               width={70}
               tickLine={false}
             />
             <Tooltip
               contentStyle={{
                 backgroundColor: "hsl(var(--card))",
                 border: "1px solid hsl(var(--border))",
                 borderRadius: "8px",
                 color: "hsl(var(--foreground))",
               }}
               cursor={{ fill: "hsl(var(--muted) / 0.3)" }}
             />
             <Bar dataKey="sales" radius={[0, 4, 4, 0]}>
               {data.map((_, index) => (
                 <Cell
                   key={`cell-${index}`}
                   fill={index === 0 ? "hsl(var(--primary))" : "hsl(var(--chart-2))"}
                 />
               ))}
             </Bar>
           </BarChart>
         </ResponsiveContainer>
       </div>
     </div>
   );
 }