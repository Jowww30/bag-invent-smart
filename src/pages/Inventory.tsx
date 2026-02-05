 import { DashboardLayout } from "@/components/layout/DashboardLayout";
 import { useState } from "react";
 import { Search, Plus, Edit2, Trash2, Filter } from "lucide-react";
 import { Button } from "@/components/ui/button";
 import { Input } from "@/components/ui/input";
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
 
 const products = [
   { id: 1, name: "Fresh Milk 1L", category: "Dairy", quantity: 45, expiry: "2025-02-15", status: "normal" },
   { id: 2, name: "White Bread", category: "Bakery", quantity: 12, expiry: "2025-02-08", status: "low" },
   { id: 3, name: "Eggs (Dozen)", category: "Dairy", quantity: 0, expiry: "2025-02-20", status: "out" },
   { id: 4, name: "Rice 5kg", category: "Dry Goods", quantity: 89, expiry: "2025-08-01", status: "normal" },
   { id: 5, name: "Cooking Oil 1L", category: "Dry Goods", quantity: 8, expiry: "2025-06-15", status: "low" },
   { id: 6, name: "Sugar 1kg", category: "Dry Goods", quantity: 120, expiry: "2026-01-01", status: "normal" },
   { id: 7, name: "Chicken Breast", category: "Meat", quantity: 25, expiry: "2025-02-07", status: "warning" },
   { id: 8, name: "Tomatoes 1kg", category: "Produce", quantity: 30, expiry: "2025-02-10", status: "warning" },
   { id: 9, name: "Bananas", category: "Produce", quantity: 50, expiry: "2025-02-09", status: "normal" },
   { id: 10, name: "Yogurt Cup", category: "Dairy", quantity: 5, expiry: "2025-02-12", status: "low" },
 ];
 
 const categories = ["All", "Dairy", "Bakery", "Dry Goods", "Meat", "Produce"];
 
 export default function Inventory() {
   const [search, setSearch] = useState("");
   const [category, setCategory] = useState("All");
 
   const filteredProducts = products.filter((product) => {
     const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
     const matchesCategory = category === "All" || product.category === category;
     return matchesSearch && matchesCategory;
   });
 
   const getStatusBadge = (status: string) => {
     switch (status) {
       case "low":
         return <span className="status-warning">Low Stock</span>;
       case "out":
         return <span className="status-low">Out of Stock</span>;
       case "warning":
         return <span className="status-warning">Expiring Soon</span>;
       default:
         return <span className="status-normal">Normal</span>;
     }
   };
 
   return (
     <DashboardLayout>
       <div className="space-y-6">
         {/* Header */}
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
           <div>
             <h1 className="text-3xl font-bold text-foreground">Inventory</h1>
             <p className="text-muted-foreground mt-1">Manage your product stock</p>
           </div>
           <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
             <Plus className="w-4 h-4 mr-2" />
             Add Product
           </Button>
         </div>
 
         {/* Filters */}
         <div className="flex flex-col md:flex-row gap-4">
           <div className="relative flex-1">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
             <Input
               placeholder="Search products..."
               value={search}
               onChange={(e) => setSearch(e.target.value)}
               className="pl-10 bg-card border-border"
             />
           </div>
           <Select value={category} onValueChange={setCategory}>
             <SelectTrigger className="w-full md:w-48 bg-card border-border">
               <Filter className="w-4 h-4 mr-2" />
               <SelectValue placeholder="Category" />
             </SelectTrigger>
             <SelectContent className="bg-card border-border">
               {categories.map((cat) => (
                 <SelectItem key={cat} value={cat}>
                   {cat}
                 </SelectItem>
               ))}
             </SelectContent>
           </Select>
         </div>
 
         {/* Table */}
         <div className="chart-container overflow-hidden">
           <Table>
             <TableHeader>
               <TableRow className="border-border hover:bg-transparent">
                 <TableHead className="text-muted-foreground">Product Name</TableHead>
                 <TableHead className="text-muted-foreground">Category</TableHead>
                 <TableHead className="text-muted-foreground">Quantity</TableHead>
                 <TableHead className="text-muted-foreground">Expiry Date</TableHead>
                 <TableHead className="text-muted-foreground">Status</TableHead>
                 <TableHead className="text-muted-foreground text-right">Actions</TableHead>
               </TableRow>
             </TableHeader>
             <TableBody>
               {filteredProducts.map((product) => (
                 <TableRow key={product.id} className="border-border hover:bg-muted/30">
                   <TableCell className="font-medium text-foreground">{product.name}</TableCell>
                   <TableCell className="text-muted-foreground">{product.category}</TableCell>
                   <TableCell className="text-foreground">{product.quantity}</TableCell>
                   <TableCell className="text-muted-foreground">{product.expiry}</TableCell>
                   <TableCell>{getStatusBadge(product.status)}</TableCell>
                   <TableCell className="text-right">
                     <div className="flex justify-end gap-2">
                       <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                         <Edit2 className="w-4 h-4" />
                       </Button>
                       <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                         <Trash2 className="w-4 h-4" />
                       </Button>
                     </div>
                   </TableCell>
                 </TableRow>
               ))}
             </TableBody>
           </Table>
         </div>
       </div>
     </DashboardLayout>
   );
 }