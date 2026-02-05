 import { DashboardLayout } from "@/components/layout/DashboardLayout";
 import { useState } from "react";
 import { Calendar, Download, ArrowUpRight, ArrowDownLeft } from "lucide-react";
 import { Button } from "@/components/ui/button";
 import {
   Table,
   TableBody,
   TableCell,
   TableHead,
   TableHeader,
   TableRow,
 } from "@/components/ui/table";
 import {
   Select,
   SelectContent,
   SelectItem,
   SelectTrigger,
   SelectValue,
 } from "@/components/ui/select";
 
 const transactions = [
   { id: 1, date: "2025-02-05", type: "sale", product: "Fresh Milk 1L", quantity: 10, amount: 750, reference: "TXN-001234" },
   { id: 2, date: "2025-02-05", type: "incoming", product: "Rice 5kg", quantity: 50, amount: 12500, reference: "PO-005678" },
   { id: 3, date: "2025-02-04", type: "sale", product: "White Bread", quantity: 25, amount: 1250, reference: "TXN-001233" },
   { id: 4, date: "2025-02-04", type: "sale", product: "Eggs (Dozen)", quantity: 15, amount: 2250, reference: "TXN-001232" },
   { id: 5, date: "2025-02-04", type: "incoming", product: "Cooking Oil 1L", quantity: 30, amount: 4500, reference: "PO-005677" },
   { id: 6, date: "2025-02-03", type: "sale", product: "Sugar 1kg", quantity: 20, amount: 1400, reference: "TXN-001231" },
   { id: 7, date: "2025-02-03", type: "sale", product: "Chicken Breast", quantity: 8, amount: 1600, reference: "TXN-001230" },
   { id: 8, date: "2025-02-02", type: "incoming", product: "Fresh Milk 1L", quantity: 100, amount: 5500, reference: "PO-005676" },
   { id: 9, date: "2025-02-02", type: "sale", product: "Bananas", quantity: 30, amount: 900, reference: "TXN-001229" },
   { id: 10, date: "2025-02-01", type: "sale", product: "Yogurt Cup", quantity: 12, amount: 720, reference: "TXN-001228" },
 ];
 
 export default function Transactions() {
   const [typeFilter, setTypeFilter] = useState("all");
 
   const filteredTransactions = transactions.filter((t) => {
     if (typeFilter === "all") return true;
     return t.type === typeFilter;
   });
 
   return (
     <DashboardLayout>
       <div className="space-y-6">
         {/* Header */}
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
           <div>
             <h1 className="text-3xl font-bold text-foreground">Transactions</h1>
             <p className="text-muted-foreground mt-1">Track sales and inventory movements</p>
           </div>
           <div className="flex gap-2">
             <Button variant="outline" className="border-border text-foreground hover:bg-muted">
               <Download className="w-4 h-4 mr-2" />
               Export CSV
             </Button>
             <Button variant="outline" className="border-border text-foreground hover:bg-muted">
               <Download className="w-4 h-4 mr-2" />
               Export PDF
             </Button>
           </div>
         </div>
 
         {/* Filters */}
         <div className="flex flex-col md:flex-row gap-4">
           <Select value={typeFilter} onValueChange={setTypeFilter}>
             <SelectTrigger className="w-full md:w-48 bg-card border-border">
               <SelectValue placeholder="Transaction Type" />
             </SelectTrigger>
             <SelectContent className="bg-card border-border">
               <SelectItem value="all">All Types</SelectItem>
               <SelectItem value="sale">Sales</SelectItem>
               <SelectItem value="incoming">Incoming</SelectItem>
             </SelectContent>
           </Select>
           <Button variant="outline" className="border-border text-foreground hover:bg-muted">
             <Calendar className="w-4 h-4 mr-2" />
             Date Range
           </Button>
         </div>
 
         {/* Summary Cards */}
         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
           <div className="stat-card">
             <p className="text-sm text-muted-foreground">Total Sales</p>
             <p className="text-2xl font-bold text-foreground">₱8,870</p>
           </div>
           <div className="stat-card">
             <p className="text-sm text-muted-foreground">Incoming Stock Value</p>
             <p className="text-2xl font-bold text-foreground">₱22,500</p>
           </div>
           <div className="stat-card">
             <p className="text-sm text-muted-foreground">Total Transactions</p>
             <p className="text-2xl font-bold text-foreground">{transactions.length}</p>
           </div>
         </div>
 
         {/* Table */}
         <div className="chart-container overflow-hidden">
           <Table>
             <TableHeader>
               <TableRow className="border-border hover:bg-transparent">
                 <TableHead className="text-muted-foreground">Date</TableHead>
                 <TableHead className="text-muted-foreground">Type</TableHead>
                 <TableHead className="text-muted-foreground">Product</TableHead>
                 <TableHead className="text-muted-foreground">Quantity</TableHead>
                 <TableHead className="text-muted-foreground">Amount</TableHead>
                 <TableHead className="text-muted-foreground">Reference</TableHead>
               </TableRow>
             </TableHeader>
             <TableBody>
               {filteredTransactions.map((txn) => (
                 <TableRow key={txn.id} className="border-border hover:bg-muted/30">
                   <TableCell className="text-muted-foreground">{txn.date}</TableCell>
                   <TableCell>
                     <div className="flex items-center gap-2">
                       {txn.type === "sale" ? (
                         <ArrowUpRight className="w-4 h-4 text-success" />
                       ) : (
                         <ArrowDownLeft className="w-4 h-4 text-chart-2" />
                       )}
                       <span className="text-foreground capitalize">{txn.type}</span>
                     </div>
                   </TableCell>
                   <TableCell className="font-medium text-foreground">{txn.product}</TableCell>
                   <TableCell className="text-foreground">{txn.quantity}</TableCell>
                   <TableCell className="text-foreground">₱{txn.amount.toLocaleString()}</TableCell>
                   <TableCell className="text-muted-foreground font-mono text-sm">{txn.reference}</TableCell>
                 </TableRow>
               ))}
             </TableBody>
           </Table>
         </div>
       </div>
     </DashboardLayout>
   );
 }