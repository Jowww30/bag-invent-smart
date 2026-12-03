<<<<<<< HEAD
import { Fragment, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Download,
  Filter,
  Loader2,
  Plus,
  Search,
  Settings2,
  Trash2,
  Archive,
} from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as XLSX from "xlsx";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/dashboard/StatCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
=======
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useState } from "react";
import { Search, Plus, Edit2, Trash2, Filter, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
>>>>>>> d3b0dea0e894a87b4f42abd9e09c982def394129
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
<<<<<<< HEAD
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
=======
>>>>>>> d3b0dea0e894a87b4f42abd9e09c982def394129
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
<<<<<<< HEAD
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { useAuthContext } from "@/contexts/AuthContext";
import { toast } from "sonner";
import {
  ensureDemoInventoryAndTransactions,
  getStatusFromQuantity,
  isMissingTransactionsTableError,
} from "@/lib/demoData";
import { buildMockTransactions, formatCurrency } from "@/lib/forecastInsights";
import { getDaysUntilExpiry, getInventoryThresholds, getStockLevel, saveInventoryThresholds, type InventoryThresholds } from "@/lib/inventoryInsights";
import { getStockUnitLabel } from "@/lib/stockUnits";

type Product = Tables<"products">;
type Transaction = Tables<"transactions">;
type InventoryStatusFilter = "all" | "critical" | "in-stock" | "low-stock" | "out";
type ProductQuantityUpdatePlan = {
  id: string;
  nextQuantity: number;
  nextStatus: string;
  previousQuantity: number;
  previousStatus: string;
};
type ProductGroup = {
  batchCount: number;
  category: string;
  earliestExpiry: string | null;
  key: string;
  name: string;
  products: Product[];
  stockUnit: string;
  totalQuantity: number;
};

const EMPTY_TRANSACTIONS: Transaction[] = [];
const PRODUCT_SWATCHES = [
  "#2d63c8",
  "#d05454",
  "#46a36b",
  "#8b66cf",
  "#d28c2c",
  "#3b8787",
];
const STATUS_FILTER_OPTIONS: Array<{ label: string; value: InventoryStatusFilter }> = [
  { label: "All Status", value: "all" },
  { label: "In Stock", value: "in-stock" },
  { label: "Low Stock", value: "low-stock" },
  { label: "Critical Stock", value: "critical" },
  { label: "Out of Stock", value: "out" },
];
const PRODUCTS_PER_PAGE = 20;

const getProductGroupKey = (product: Pick<Product, "category" | "name" | "stock_unit">) =>
  `${product.name.trim().toLowerCase()}::${product.category.trim().toLowerCase()}::${product.stock_unit}`;

const getProductExpirySortValue = (product: Product) => {
  if (!product.expiry_date) {
    return Number.POSITIVE_INFINITY;
  }

  const value = new Date(`${product.expiry_date}T00:00:00.000Z`).getTime();
  return Number.isNaN(value) ? Number.POSITIVE_INFINITY : value;
};

const sortProductsByBatch = (left: Product, right: Product) =>
  getProductExpirySortValue(left) - getProductExpirySortValue(right) ||
  new Date(left.created_at).getTime() - new Date(right.created_at).getTime() ||
  left.id.localeCompare(right.id);

const getTodayDateKey = () =>
  new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .split("T")[0];

const isExpiredProduct = (product: Product, todayDateKey: string) =>
  Boolean(product.expiry_date && product.expiry_date < todayDateKey);

const buildPaginationItems = (currentPage: number, totalPages: number): Array<number | "ellipsis"> => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = new Set([1, totalPages, currentPage - 1, currentPage, currentPage + 1]);
  const visiblePages = Array.from(pages)
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((left, right) => left - right);

  const items: Array<number | "ellipsis"> = [];
  let previousPage = 0;

  visiblePages.forEach((page) => {
    if (page - previousPage > 1) {
      items.push("ellipsis");
    }

    items.push(page);
    previousPage = page;
  });

  return items;
};

type InventoryPaginationProps = {
  currentPage: number;
  itemLabel: string;
  onPageChange: (page: number) => void;
  totalCount: number;
  totalPages: number;
};

const InventoryPagination = ({
  currentPage,
  itemLabel,
  onPageChange,
  totalCount,
  totalPages,
}: InventoryPaginationProps) => {
  if (totalPages <= 1) {
    return null;
  }

  const activePage = Math.min(currentPage, totalPages);
  const paginationItems = buildPaginationItems(activePage, totalPages);
  const startItem = (activePage - 1) * PRODUCTS_PER_PAGE + 1;
  const endItem = Math.min(activePage * PRODUCTS_PER_PAGE, totalCount);

  return (
    <div className="flex flex-col gap-3 border-t border-white/20 px-3 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-[#666]">
        Showing {Math.min(startItem, totalCount)}-{endItem} of {totalCount} {itemLabel}
      </p>
      <Pagination className="mx-0 justify-start sm:justify-end">
        <PaginationContent className="flex-wrap">
          <PaginationItem>
            <PaginationPrevious
              href="#"
              aria-disabled={activePage === 1}
              tabIndex={activePage === 1 ? -1 : 0}
              className={activePage === 1 ? "pointer-events-none opacity-50" : undefined}
              onClick={(event) => {
                event.preventDefault();

                if (activePage === 1) {
                  return;
                }

                onPageChange(activePage - 1);
              }}
            />
          </PaginationItem>
          {paginationItems.map((item, index) =>
            item === "ellipsis" ? (
              <PaginationItem key={`pagination-ellipsis-${index}`}>
                <PaginationEllipsis />
              </PaginationItem>
            ) : (
              <PaginationItem key={item}>
                <PaginationLink
                  href="#"
                  size="default"
                  isActive={item === activePage}
                  className={
                    item === activePage
                      ? "bg-[#171717] text-white hover:bg-[#171717] hover:text-white"
                      : undefined
                  }
                  onClick={(event) => {
                    event.preventDefault();
                    onPageChange(item);
                  }}
                >
                  {item}
                </PaginationLink>
              </PaginationItem>
            ),
          )}
          <PaginationItem>
            <PaginationNext
              href="#"
              aria-disabled={activePage === totalPages}
              tabIndex={activePage === totalPages ? -1 : 0}
              className={activePage === totalPages ? "pointer-events-none opacity-50" : undefined}
              onClick={(event) => {
                event.preventDefault();

                if (activePage === totalPages) {
                  return;
                }

                onPageChange(activePage + 1);
              }}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
};

const getProductColor = (name: string) =>
  PRODUCT_SWATCHES[
    [...name].reduce((sum, character) => sum + character.charCodeAt(0), 0) %
      PRODUCT_SWATCHES.length
  ];

const getUnitPriceKey = (name: string, stockUnit: string) =>
  `${name.trim().toLowerCase()}::${stockUnit}`;

const buildUnitPriceByName = (transactions: Transaction[]) => {
  const sortedTransactions = [...transactions].sort(
    (left, right) =>
      right.date.localeCompare(left.date) || right.created_at.localeCompare(left.created_at),
  );

  const values = new Map<string, number>();

  sortedTransactions.forEach((transaction) => {
    const key = getUnitPriceKey(transaction.product_name, transaction.stock_unit);
    if (values.has(key) || transaction.quantity <= 0) {
      return;
    }

    values.set(key, transaction.amount);
  });

  return values;
};

const buildGroupQuantityUpdatePlan = (
  group: ProductGroup,
  nextTotalQuantity: number,
): ProductQuantityUpdatePlan[] => {
  const targetQuantity = Math.max(0, Math.floor(nextTotalQuantity));

  if (targetQuantity === group.totalQuantity) {
    return [];
  }

  const sortedProducts = [...group.products].sort(sortProductsByBatch);

  if (targetQuantity > group.totalQuantity) {
    const targetBatch = sortedProducts[sortedProducts.length - 1];

    if (!targetBatch) {
      return [];
    }

    const nextQuantityForBatch = targetBatch.quantity + (targetQuantity - group.totalQuantity);

    return [
      {
        id: targetBatch.id,
        nextQuantity: nextQuantityForBatch,
        nextStatus: getStatusFromQuantity(nextQuantityForBatch),
        previousQuantity: targetBatch.quantity,
        previousStatus: targetBatch.status,
      },
    ];
  }

  let remainingQuantityToDeduct = group.totalQuantity - targetQuantity;
  const updates: ProductQuantityUpdatePlan[] = [];

  for (const product of sortedProducts) {
    if (remainingQuantityToDeduct === 0) {
      break;
    }

    const deductedQuantity = Math.min(product.quantity, remainingQuantityToDeduct);
    const nextQuantityForBatch = product.quantity - deductedQuantity;

    updates.push({
      id: product.id,
      nextQuantity: nextQuantityForBatch,
      nextStatus: getStatusFromQuantity(nextQuantityForBatch),
      previousQuantity: product.quantity,
      previousStatus: product.status,
    });

    remainingQuantityToDeduct -= deductedQuantity;
  }

  return updates;
};

export default function Inventory() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [statusFilter, setStatusFilter] = useState<InventoryStatusFilter>("all");
  const [currentProductsPage, setCurrentProductsPage] = useState(1);
  const [currentExpiredProductsPage, setCurrentExpiredProductsPage] = useState(1);
  const [currentArchivedProductsPage, setCurrentArchivedProductsPage] = useState(1);
  const [quantityDrafts, setQuantityDrafts] = useState<Record<string, string>>({});
  const [isSeeding, setIsSeeding] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<string[]>([]);
  const [productPendingDelete, setProductPendingDelete] = useState<Product | null>(null);
  const [productPendingArchive, setProductPendingArchive] = useState<Product | null>(null);
  const [archiveReason, setArchiveReason] = useState("");
  const [deleteReason, setDeleteReason] = useState("");
  const [productPendingRestore, setProductPendingRestore] = useState<Product | null>(null);
  const [restoreComment, setRestoreComment] = useState("");
  const [productGroupPendingDelete, setProductGroupPendingDelete] = useState<ProductGroup | null>(null);
  const [isThresholdDialogOpen, setIsThresholdDialogOpen] = useState(false);

  const { user } = useAuthContext();
  const queryClient = useQueryClient();
  const todayDateKey = getTodayDateKey();
  const [thresholds, setThresholds] = useState<InventoryThresholds>(() => getInventoryThresholds(user?.id));
  const [thresholdDraft, setThresholdDraft] = useState<InventoryThresholds>(() => getInventoryThresholds(user?.id));

  useEffect(() => {
    const next = getInventoryThresholds(user?.id);
    setThresholds(next);
    setThresholdDraft(next);
  }, [user?.id]);

  const isExpiringSoon = (expiryDate: string | null) => {
    const daysUntilExpiry = getDaysUntilExpiry(expiryDate);
    return Number.isFinite(daysUntilExpiry) && daysUntilExpiry >= 0 && daysUntilExpiry <= thresholds.expiryDays;
  };

  useEffect(() => {
    if (!user) {
      return;
    }

    let active = true;

    const seedProducts = async () => {
      setIsSeeding(true);

      try {
        const result = await ensureDemoInventoryAndTransactions(user.id);

        if (!active) {
          return;
        }

        if (result.seededProducts || result.seededTransactions) {
          queryClient.invalidateQueries({ queryKey: ["products", user.id] });
          queryClient.invalidateQueries({ queryKey: ["transactions", user.id] });
        }
      } catch (error) {
        if (!active) {
          return;
        }

        toast.error(error instanceof Error ? error.message : "Failed to load inventory");
      } finally {
        if (active) {
          setIsSeeding(false);
        }
      }
    };

    seedProducts();

    return () => {
      active = false;
    };
  }, [queryClient, user]);

  const { data: products = [], isLoading: isProductsLoading } = useQuery<Product[]>({
    queryKey: ["products", user?.id],
    enabled: !!user,
=======
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuthContext } from "@/contexts/AuthContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const categories = ["All", "Dairy", "Bakery", "Dry Goods", "Meat", "Produce", "Beverages", "Snacks", "Uncategorized"];

const getStatusFromQuantity = (quantity: number): string => {
  if (quantity === 0) return "out";
  if (quantity <= 10) return "low";
  return "normal";
};

export default function Inventory() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [form, setForm] = useState({
    name: "",
    category: "Uncategorized",
    quantity: 0,
    expiry_date: "",
  });

  const { user } = useAuthContext();
  const queryClient = useQueryClient();

  const { data: products = [], isLoading } = useQuery({
    queryKey: ["products"],
>>>>>>> d3b0dea0e894a87b4f42abd9e09c982def394129
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
<<<<<<< HEAD
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });

      if (error) {
        throw error;
      }

      return data;
    },
  });

  const { data: transactionResult, isLoading: isTransactionsLoading } = useQuery<{
    items: Transaction[];
    source: "db" | "mock";
  }>({
    queryKey: ["transactions", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .eq("user_id", user!.id)
        .order("date", { ascending: false })
        .order("created_at", { ascending: false });

      if (error) {
        if (isMissingTransactionsTableError(error)) {
          return { items: buildMockTransactions(user!.id), source: "mock" as const };
        }

        throw error;
      }

      return { items: data, source: "db" as const };
    },
  });

  const transactions = transactionResult?.items ?? EMPTY_TRANSACTIONS;

  const categoryOptions = useMemo(() => {
    const options = new Set<string>();

    products.forEach((product) => {
      if (product.category.trim()) {
        options.add(product.category);
      }
    });

    return ["All", ...Array.from(options).sort((left, right) => left.localeCompare(right))];
  }, [products]);

  const archivedProducts = useMemo(() => products.filter((product) => Boolean(product.archived_at)), [products]);
  const filteredProducts = useMemo(
    () =>
      products.filter((product) => {
        if (product.archived_at) return false;
        const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
        const matchesCategory = category === "All" || product.category === category;
        return matchesSearch && matchesCategory;
      }),
    [category, products, search],
  );

  const expiredProducts = useMemo(
    () =>
      filteredProducts
        .filter((product) => isExpiredProduct(product, todayDateKey))
        .sort(sortProductsByBatch),
    [filteredProducts, todayDateKey],
  );

  const activeProducts = useMemo(
    () => filteredProducts.filter((product) => !isExpiredProduct(product, todayDateKey)),
    [filteredProducts, todayDateKey],
  );

  const groupedProducts = useMemo<ProductGroup[]>(() => {
    const groups = new Map<string, ProductGroup>();

    activeProducts.forEach((product) => {
      const key = getProductGroupKey(product);
      const existingGroup = groups.get(key);

      if (existingGroup) {
        existingGroup.products.push(product);
        existingGroup.totalQuantity += product.quantity;
        existingGroup.batchCount += 1;
        return;
      }

      groups.set(key, {
        batchCount: 1,
        category: product.category,
        earliestExpiry: product.expiry_date,
        key,
        name: product.name,
        products: [product],
        stockUnit: product.stock_unit,
        totalQuantity: product.quantity,
      });
    });

    return Array.from(groups.values())
      .map((group) => {
        const sortedProducts = [...group.products].sort(sortProductsByBatch);

        return {
          ...group,
          earliestExpiry:
            sortedProducts.find((product) => product.expiry_date)?.expiry_date ?? null,
          products: sortedProducts,
          totalQuantity: sortedProducts.reduce((sum, product) => sum + product.quantity, 0),
        };
      })
      .sort(
        (left, right) =>
          left.name.localeCompare(right.name) || left.category.localeCompare(right.category),
      );
  }, [activeProducts]);

  useEffect(() => {
    setQuantityDrafts(
      Object.fromEntries(
        groupedProducts.map((group) => [group.key, String(group.totalQuantity)]),
      ),
    );
  }, [groupedProducts]);

  const toggleGroup = (groupKey: string) => {
    setExpandedGroups((currentGroups) =>
      currentGroups.includes(groupKey)
        ? currentGroups.filter((currentKey) => currentKey !== groupKey)
        : [...currentGroups, groupKey],
    );
  };

=======
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const addMutation = useMutation({
    mutationFn: async (product: typeof form) => {
      const { error } = await supabase.from("products").insert({
        name: product.name,
        category: product.category,
        quantity: product.quantity,
        expiry_date: product.expiry_date || null,
        status: getStatusFromQuantity(product.quantity),
        user_id: user!.id,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product added successfully");
      resetForm();
    },
    onError: (err: any) => toast.error(err.message),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, ...product }: any) => {
      const { error } = await supabase
        .from("products")
        .update({
          name: product.name,
          category: product.category,
          quantity: product.quantity,
          expiry_date: product.expiry_date || null,
          status: getStatusFromQuantity(product.quantity),
        })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product updated");
      resetForm();
    },
    onError: (err: any) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product deleted");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const resetForm = () => {
    setForm({ name: "", category: "Uncategorized", quantity: 0, expiry_date: "" });
    setEditingProduct(null);
    setDialogOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Product name is required");
      return;
    }
    if (editingProduct) {
      updateMutation.mutate({ id: editingProduct.id, ...form });
    } else {
      addMutation.mutate(form);
    }
  };

  const handleEdit = (product: any) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      category: product.category,
      quantity: product.quantity,
      expiry_date: product.expiry_date || "",
    });
    setDialogOpen(true);
  };

  const filteredProducts = products.filter((product: any) => {
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "All" || product.category === category;
    return matchesSearch && matchesCategory;
  });

>>>>>>> d3b0dea0e894a87b4f42abd9e09c982def394129
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "low":
        return <span className="status-warning">Low Stock</span>;
<<<<<<< HEAD
      case "critical":
        return <span className="status-low">Critical Stock</span>;
      case "out":
        return <span className="status-low">Out of Stock</span>;
      default:
        return <span className="status-normal">In Stock</span>;
    }
  };

  const getGroupStatus = (group: ProductGroup) => {
    return getStockLevel(group.totalQuantity, thresholds);
  };

  const groupedProductsByStatus = useMemo(
    () =>
      groupedProducts.filter((group) => {
        if (statusFilter === "all") {
          return true;
        }

        const groupStatus = getGroupStatus(group);

        switch (statusFilter) {
          case "in-stock":
            return groupStatus === "normal";
          case "low-stock":
            return groupStatus === "low";
          case "critical":
            return groupStatus === "critical";
          case "out":
            return groupStatus === "out";
          default:
            return true;
        }
      }),
    [groupedProducts, statusFilter, thresholds],
  );

  useEffect(() => {
    setCurrentProductsPage(1);
  }, [category, search, statusFilter]);

  useEffect(() => {
    setCurrentExpiredProductsPage(1);
  }, [category, search]);

  useEffect(() => {
    const visibleGroupKeys = new Set(groupedProductsByStatus.map((group) => group.key));

    setExpandedGroups((currentGroups) =>
      currentGroups.filter((groupKey) => visibleGroupKeys.has(groupKey)),
    );
  }, [groupedProductsByStatus]);

  const totalProductPages = Math.ceil(groupedProductsByStatus.length / PRODUCTS_PER_PAGE);
  const activeProductsPage = totalProductPages === 0 ? 1 : Math.min(currentProductsPage, totalProductPages);
  const paginatedProducts = useMemo(
    () =>
      groupedProductsByStatus.slice(
        (activeProductsPage - 1) * PRODUCTS_PER_PAGE,
        activeProductsPage * PRODUCTS_PER_PAGE,
      ),
    [activeProductsPage, groupedProductsByStatus],
  );
  const totalExpiredPages = Math.ceil(expiredProducts.length / PRODUCTS_PER_PAGE);
  const activeExpiredProductsPage = totalExpiredPages === 0 ? 1 : Math.min(currentExpiredProductsPage, totalExpiredPages);
  const paginatedExpiredProducts = useMemo(
    () =>
      expiredProducts.slice(
        (activeExpiredProductsPage - 1) * PRODUCTS_PER_PAGE,
        activeExpiredProductsPage * PRODUCTS_PER_PAGE,
      ),
    [activeExpiredProductsPage, expiredProducts],
  );
  const totalArchivedPages = Math.ceil(archivedProducts.length / PRODUCTS_PER_PAGE);
  const activeArchivedProductsPage = totalArchivedPages === 0 ? 1 : Math.min(currentArchivedProductsPage, totalArchivedPages);
  const paginatedArchivedProducts = useMemo(() => archivedProducts.slice((activeArchivedProductsPage - 1) * PRODUCTS_PER_PAGE, activeArchivedProductsPage * PRODUCTS_PER_PAGE), [activeArchivedProductsPage, archivedProducts]);
  const expiredPaginationItems = useMemo(
    () => buildPaginationItems(activeExpiredProductsPage, totalExpiredPages),
    [activeExpiredProductsPage, totalExpiredPages],
  );

  const getDraftQuantityValue = (group: ProductGroup) =>
    quantityDrafts[group.key] ?? String(group.totalQuantity);

  const getNormalizedDraftQuantity = (group: ProductGroup) => {
    const draftValue = getDraftQuantityValue(group);

    if (!draftValue.trim()) {
      return group.totalQuantity;
    }

    const parsedValue = Number.parseInt(draftValue, 10);
    return Number.isNaN(parsedValue) ? group.totalQuantity : Math.max(0, parsedValue);
  };

  const isGroupQuantityDirty = (group: ProductGroup) =>
    getNormalizedDraftQuantity(group) !== group.totalQuantity;

  const handleQuantityDraftChange = (groupKey: string, value: string) => {
    const normalizedValue = value.replace(/[^\d]/g, "");

    setQuantityDrafts((currentDrafts) => ({
      ...currentDrafts,
      [groupKey]: normalizedValue,
    }));
  };

  const handleQuantityDraftBlur = (group: ProductGroup) => {
    setQuantityDrafts((currentDrafts) => ({
      ...currentDrafts,
      [group.key]: String(getNormalizedDraftQuantity(group)),
    }));
  };

  const handleAdjustGroupQuantity = (group: ProductGroup, delta: number) => {
    const nextQuantity = Math.max(0, getNormalizedDraftQuantity(group) + delta);

    setQuantityDrafts((currentDrafts) => ({
      ...currentDrafts,
      [group.key]: String(nextQuantity),
    }));
  };

  const saveGroupQuantityMutation = useMutation({
    mutationFn: async ({ group, nextQuantity }: { group: ProductGroup; nextQuantity: number }) => {
      if (!user) {
        throw new Error("You must be signed in to update inventory.");
      }

      const updates = buildGroupQuantityUpdatePlan(group, nextQuantity);
      const appliedUpdates: ProductQuantityUpdatePlan[] = [];

      try {
        for (const update of updates) {
          const { error } = await supabase
            .from("products")
            .update({
              quantity: update.nextQuantity,
              status: update.nextStatus,
            })
            .eq("id", update.id)
            .eq("user_id", user.id);

          if (error) {
            throw error;
          }

          appliedUpdates.push(update);
        }
      } catch (error) {
        for (const update of [...appliedUpdates].reverse()) {
          await supabase
            .from("products")
            .update({
              quantity: update.previousQuantity,
              status: update.previousStatus,
            })
            .eq("id", update.id)
            .eq("user_id", user.id);
        }

        throw error;
      }

      return {
        groupKey: group.key,
        nextQuantity,
        productName: group.name,
      };
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Failed to update inventory quantity.");
    },
    onSuccess: async ({ groupKey, nextQuantity, productName }) => {
      setQuantityDrafts((currentDrafts) => ({
        ...currentDrafts,
        [groupKey]: String(nextQuantity),
      }));

      toast.success(`Saved quantity changes for ${productName}.`);
      await queryClient.invalidateQueries({ queryKey: ["products", user?.id] });
      await queryClient.refetchQueries({ queryKey: ["products", user?.id] });
    },
  });

  const handleSaveGroupQuantity = (group: ProductGroup) => {
    const nextQuantity = getNormalizedDraftQuantity(group);

    if (nextQuantity === group.totalQuantity) {
      return;
    }

    saveGroupQuantityMutation.mutate({
      group,
      nextQuantity,
    });
  };

  const archiveProductMutation = useMutation({
    mutationFn: async ({ product, reason }: { product: Product; reason: string }) => {
      if (!user || !reason.trim()) throw new Error("A comment is required to archive a product.");
      const { error } = await supabase.from("products").update({ archived_at: new Date().toISOString(), archive_reason: reason.trim() }).eq("id", product.id).eq("user_id", user.id);
      if (error) throw error;
      return product;
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Failed to archive product."),
    onSuccess: (product) => {
      setProductPendingArchive(null); setArchiveReason("");
      toast.success(`${product.name} archived.`);
      queryClient.invalidateQueries({ queryKey: ["products", user?.id] });
    },
  });

  const deleteArchivedProductMutation = useMutation({
    mutationFn: async ({ product, reason }: { product: Product; reason: string }) => {
      if (!user || !reason.trim()) throw new Error("A comment is required to permanently delete a product.");
      const { error: detachError } = await supabase.from("transactions").update({ product_id: null }).eq("product_id", product.id).eq("user_id", user.id);
      if (detachError && !isMissingTransactionsTableError(detachError)) throw detachError;
      const { error } = await supabase.from("products").delete().eq("id", product.id).eq("user_id", user.id).not("archived_at", "is", null);
      if (error) throw error;
      return product;
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Failed to delete archived product."),
    onSuccess: (product) => {
      setProductPendingDelete(null); setDeleteReason("");
      toast.success(`${product.name} permanently deleted.`);
      queryClient.invalidateQueries({ queryKey: ["products", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["transactions", user?.id] });
    },
  });

  const restoreArchivedProductMutation = useMutation({
    mutationFn: async ({ product, comment }: { product: Product; comment: string }) => {
      if (!user || !comment.trim()) throw new Error("A comment is required to restore a product.");
      const { error } = await supabase.from("products").update({ archived_at: null, restore_comment: comment.trim() }).eq("id", product.id).eq("user_id", user.id).not("archived_at", "is", null);
      if (error) throw error;
      return product;
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Failed to restore product."),
    onSuccess: (product) => {
      setProductPendingRestore(null); setRestoreComment("");
      toast.success(`${product.name} restored to active inventory.`);
      queryClient.invalidateQueries({ queryKey: ["products", user?.id] });
    },
  });

  const deleteExpiredProductMutation = useMutation({
    mutationFn: async (product: Product) => {
      if (!user) {
        throw new Error("You must be signed in to delete inventory.");
      }

      const { error: detachTransactionsError } = await supabase
        .from("transactions")
        .update({ product_id: null })
        .eq("product_id", product.id)
        .eq("user_id", user.id);

      if (detachTransactionsError && !isMissingTransactionsTableError(detachTransactionsError)) {
        throw detachTransactionsError;
      }

      const { error: deleteError } = await supabase
        .from("products")
        .delete()
        .eq("id", product.id)
        .eq("user_id", user.id);

      if (deleteError) {
        throw deleteError;
      }

      return product;
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Failed to delete expired product.");
    },
    onSuccess: (deletedProduct) => {
      setProductPendingDelete(null);
      toast.success(`Deleted expired batch for ${deletedProduct.name}.`);
      queryClient.invalidateQueries({ queryKey: ["products", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["transactions", user?.id] });
    },
  });

  const deleteProductGroupMutation = useMutation({
    mutationFn: async (group: ProductGroup) => {
      if (!user) {
        throw new Error("You must be signed in to delete inventory.");
      }

      // Detach transactions from all products in the group
      const { error: detachTransactionsError } = await supabase
        .from("transactions")
        .update({ product_id: null })
        .in(
          "product_id",
          group.products.map((p) => p.id),
        )
        .eq("user_id", user.id);

      if (detachTransactionsError && !isMissingTransactionsTableError(detachTransactionsError)) {
        throw detachTransactionsError;
      }

      // Delete all products in the group
      const { error: deleteError } = await supabase
        .from("products")
        .delete()
        .in(
          "id",
          group.products.map((p) => p.id),
        )
        .eq("user_id", user.id);

      if (deleteError) {
        throw deleteError;
      }

      return group;
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Failed to delete product batch.");
    },
    onSuccess: (deletedGroup) => {
      setProductGroupPendingDelete(null);
      const message = `Deleted all ${deletedGroup.batchCount} batch(es) of ${deletedGroup.name}. Linked transactions were kept.`;
      toast.success(message);
      queryClient.invalidateQueries({ queryKey: ["products", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["transactions", user?.id] });
    },
  });

  const unitPriceByName = useMemo(() => buildUnitPriceByName(transactions), [transactions]);
  const totalUnits = useMemo(
    () => groupedProducts.reduce((sum, group) => sum + group.totalQuantity, 0),
    [groupedProducts],
  );
  const lowStockGroups = useMemo(
    () => groupedProducts.filter((group) => ["low", "critical"].includes(getGroupStatus(group))).length,
    [groupedProducts, thresholds],
  );
  const expiringSoonCount = useMemo(
    () =>
      groupedProducts.filter((group) => {
        const daysUntilExpiry = getDaysUntilExpiry(group.earliestExpiry);
        return Number.isFinite(daysUntilExpiry) && daysUntilExpiry >= 0 && daysUntilExpiry <= thresholds.expiryDays;
      }).length,
    [groupedProducts, thresholds],
  );
  const inventoryValue = useMemo(
    () =>
      groupedProducts.reduce(
        (sum, group) =>
          sum +
          group.totalQuantity *
            (unitPriceByName.get(getUnitPriceKey(group.name, group.stockUnit)) ?? 0),
        0,
      ),
    [groupedProducts, unitPriceByName],
  );
  const expiredUnits = useMemo(
    () => expiredProducts.reduce((total, product) => total + product.quantity, 0),
    [expiredProducts],
  );
  const isLoading = isProductsLoading || isTransactionsLoading || isSeeding;

  const getActiveInventoryEmptyState = () => {
    if (products.length === 0) {
      return "Products will appear here after you record an incoming transaction.";
    }

    if (filteredProducts.length === 0) {
      return "No inventory matches the current search or category filter.";
    }

    if (statusFilter !== "all" && groupedProducts.length > 0 && groupedProductsByStatus.length === 0) {
      return "No active inventory matches the selected status filter.";
    }

    return "No active inventory matches the current filters. Expired batches are listed below.";
  };

  const handleExportInventory = () => {
    const activeInventory = products.filter((product) => !product.archived_at);
    if (activeInventory.length === 0) {
      toast.error("No active inventory available to export.");
      return;
    }

    const rows = [
      ["Exported on", getTodayDateKey()],
      [],
      ["Product", "Category", "Quantity", "Stock Unit", "Status", "Expiry Date", "Date Added"],
      ...activeInventory.map((product) => [
        product.name,
        product.category,
        String(product.quantity),
        getStockUnitLabel(product.stock_unit, product.quantity),
        product.status,
        product.expiry_date ?? "",
        product.created_at.slice(0, 10),
      ]),
    ];
    const worksheet = XLSX.utils.aoa_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Inventory");
    XLSX.writeFile(workbook, `bag-invent-inventory-${getTodayDateKey()}.xlsx`);
  };

  return (
    <DashboardLayout pageLabel="Inventory">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-[2rem] font-medium text-[#171717]">Inventory Management</h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <a className="workspace-action" href="#inventory-archive" aria-label={`Jump to Archive (${archivedProducts.length} products)`}>
              <Archive className="mr-2 h-4 w-4" />
              Archive <span className="ml-1 rounded-full bg-white/60 px-2 py-0.5 text-xs">{archivedProducts.length}</span>
            </a>
            <button className="workspace-action" onClick={() => setIsThresholdDialogOpen(true)}>
              <Settings2 className="mr-2 h-4 w-4" />
              Stock thresholds
            </button>
            <button className="workspace-action" onClick={() => navigate("/transactions")}>
              <Plus className="mr-2 h-4 w-4" />
              Add Item
            </button>
            <button className="workspace-action" onClick={handleExportInventory}>
              <Download className="mr-2 h-4 w-4" />
              Export
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard title="Total products" value={totalUnits.toLocaleString()} badgeText="12% From last month" />
          <StatCard
            title="Low Stock Items"
            value={lowStockGroups}
            badgeText="Attention!"
            variant="warning"
          />
          <StatCard
            title="Expiring Soon"
            value={expiringSoonCount}
            badgeText="Alert!"
            variant="danger"
          />
          <StatCard
            title="Inventory Value"
            value={formatCurrency(inventoryValue)}
            badgeText="Estimated value"
            variant="success"
          />
        </div>

        <div className="flex flex-col gap-4 lg:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6e6e6e]" />
            <Input
              placeholder="Search products..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-11 rounded-[4px] border-0 bg-[#efebe6] pl-10 text-[#171717] focus-visible:ring-1 focus-visible:ring-[#cf5a5a] focus-visible:ring-offset-0"
            />
          </div>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="h-11 w-full rounded-[4px] border-0 bg-[#efebe6] text-[#171717] lg:w-[220px]">
              <Filter className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent className="border-[#d9d2c9] bg-[#f7f4ef] text-[#171717]">
              {categoryOptions.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
=======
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
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Inventory</h1>
            <p className="text-muted-foreground mt-1">Manage your product stock</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={(open) => { if (!open) resetForm(); setDialogOpen(open); }}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                <Plus className="w-4 h-4 mr-2" />
                Add Product
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle className="text-foreground">
                  {editingProduct ? "Edit Product" : "Add Product"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Product Name</Label>
                  <Input
                    id="name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Fresh Milk 1L"
                    className="bg-background border-border"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                    <SelectTrigger className="bg-background border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      {categories.filter((c) => c !== "All").map((cat) => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min={0}
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: parseInt(e.target.value) || 0 })}
                    className="bg-background border-border"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expiry">Expiry Date</Label>
                  <Input
                    id="expiry"
                    type="date"
                    value={form.expiry_date}
                    onChange={(e) => setForm({ ...form, expiry_date: e.target.value })}
                    className="bg-background border-border"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                  disabled={addMutation.isPending || updateMutation.isPending}
                >
                  {(addMutation.isPending || updateMutation.isPending) && (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  )}
                  {editingProduct ? "Update Product" : "Add Product"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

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
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
>>>>>>> d3b0dea0e894a87b4f42abd9e09c982def394129
              ))}
            </SelectContent>
          </Select>
        </div>

<<<<<<< HEAD
        <div className="workspace-table">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-[#666]" />
            </div>
          ) : (
            <>
              <Table>
              <TableHeader>
                <TableRow className="border-b border-white/40 hover:bg-transparent">
                  <TableHead className="text-[#4c4c4c]">Product</TableHead>
                  <TableHead className="text-[#4c4c4c]">Category</TableHead>
                  <TableHead className="text-[#4c4c4c]">Stock</TableHead>
                  <TableHead className="text-[#4c4c4c]">Price</TableHead>
                  <TableHead className="text-[#4c4c4c]">Expiry</TableHead>
                  <TableHead className="text-[#4c4c4c]">
                    <Select
                      value={statusFilter}
                      onValueChange={(value) => setStatusFilter(value as InventoryStatusFilter)}
                    >
                      <SelectTrigger
                        aria-label="Filter inventory by status"
                        className="h-8 w-[150px] rounded-[4px] border border-white/30 bg-transparent px-3 text-xs font-medium text-[#4c4c4c] shadow-none hover:bg-white/10 focus:ring-1 focus:ring-[#cf5a5a] focus:ring-offset-0"
                      >
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent className="border-[#d9d2c9] bg-[#f7f4ef] text-[#171717]">
                        {STATUS_FILTER_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableHead>
                  <TableHead className="text-right text-[#4c4c4c]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {groupedProductsByStatus.length === 0 ? (
                  <TableRow className="border-white/0">
                    <TableCell colSpan={7} className="py-12 text-center text-[#686868]">
                      {getActiveInventoryEmptyState()}
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedProducts.map((group) => {
                    const isExpanded = expandedGroups.includes(group.key);
                    const hasMultipleBatches = group.batchCount > 1;
                    const draftQuantity = getDraftQuantityValue(group);
                    const isSavingGroup =
                      saveGroupQuantityMutation.isPending &&
                      saveGroupQuantityMutation.variables?.group.key === group.key;
                    const hasUnsavedQuantityChange = isGroupQuantityDirty(group);

                    return (
                      <Fragment key={group.key}>
                        <TableRow className="border-b border-white/25 hover:bg-white/15">
                          <TableCell className="font-medium text-[#171717]">
                            {hasMultipleBatches ? (
                              <button
                                type="button"
                                onClick={() => toggleGroup(group.key)}
                                aria-expanded={isExpanded}
                                className="-m-2 flex w-full items-center gap-3 rounded-[4px] p-2 text-left transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#cf5a5a]"
                              >
                                <div
                                  className="product-thumb text-white"
                                  style={{ backgroundColor: getProductColor(group.name) }}
                                >
                                  {group.name.slice(0, 1).toUpperCase()}
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    {isExpanded ? (
                                      <ChevronDown className="h-4 w-4 text-[#666]" />
                                    ) : (
                                      <ChevronRight className="h-4 w-4 text-[#666]" />
                                    )}
                                    <span>{group.name}</span>
                                  </div>
                                  <p className="text-xs text-[#666]">
                                    {group.batchCount} stock batches ·{" "}
                                    {getStockUnitLabel(group.stockUnit, group.totalQuantity)}
                                  </p>
                                </div>
                              </button>
                            ) : (
                              <div className="flex items-center gap-3">
                                <div
                                  className="product-thumb text-white"
                                  style={{ backgroundColor: getProductColor(group.name) }}
                                >
                                  {group.name.slice(0, 1).toUpperCase()}
                                </div>
                                <div>
                                  <span>{group.name}</span>
                                  <p className="text-xs text-[#666]">
                                    Single batch · {getStockUnitLabel(group.stockUnit, group.totalQuantity)}
                                  </p>
                                </div>
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="text-[#444]">{group.category}</TableCell>
                          <TableCell className="text-[#171717]">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleAdjustGroupQuantity(group, -1)}
                                disabled={saveGroupQuantityMutation.isPending}
                                className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-white/30 bg-white/10 text-sm font-medium text-[#171717] transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
                                aria-label={`Decrease ${group.name} quantity`}
                              >
                                -
                              </button>
                              <Input
                                inputMode="numeric"
                                aria-label={`${group.name} quantity`}
                                value={draftQuantity}
                                onChange={(event) =>
                                  handleQuantityDraftChange(group.key, event.target.value)
                                }
                                onBlur={() => handleQuantityDraftBlur(group)}
                                disabled={saveGroupQuantityMutation.isPending}
                                className="h-8 w-20 rounded-[4px] border-white/30 bg-white/10 px-2 text-center text-sm text-[#171717] focus-visible:ring-1 focus-visible:ring-[#cf5a5a] focus-visible:ring-offset-0"
                              />
                              <button
                                type="button"
                                onClick={() => handleAdjustGroupQuantity(group, 1)}
                                disabled={saveGroupQuantityMutation.isPending}
                                className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-white/30 bg-white/10 text-sm font-medium text-[#171717] transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
                                aria-label={`Increase ${group.name} quantity`}
                              >
                                +
                              </button>
                            </div>
                          </TableCell>
                          <TableCell className="text-[#171717]">
                            {formatCurrency(
                              unitPriceByName.get(getUnitPriceKey(group.name, group.stockUnit)) ?? 0,
                            )}
                          </TableCell>
                          <TableCell className="text-[#444]">{group.earliestExpiry ?? "-"}</TableCell>
                          <TableCell>
                            <div className="flex flex-wrap items-center gap-2">
                              {getStatusBadge(getGroupStatus(group))}
                              {isExpiringSoon(group.earliestExpiry) ? (
                                <span className="status-warning">Expiring Soon</span>
                              ) : null}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => handleSaveGroupQuantity(group)}
                                disabled={!hasUnsavedQuantityChange || saveGroupQuantityMutation.isPending}
                                className="h-8 rounded-[4px] bg-[#6b95df] px-3 text-xs font-medium text-white hover:bg-[#5f88d1]"
                              >
                                {isSavingGroup ? (
                                  <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Saving
                                  </>
                                ) : (
                                  "Save Changes"
                                )}
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => setProductPendingArchive(group.products[0] ?? null)}
                                className="h-8 text-[#555] hover:bg-white/50"
                              >
                                <Archive className="mr-2 h-4 w-4" />
                                Archive
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                        {hasMultipleBatches && isExpanded ? (
                          <TableRow className="border-b border-white/25 bg-white/20 hover:bg-white/20">
                            <TableCell colSpan={7} className="px-4 py-4">
                              <div className="grid gap-3 md:grid-cols-3">
                                {group.products.map((product, index) => (
                                  <div key={product.id} className="rounded-[4px] bg-[#efebe6] p-3">
                                    <p className="text-sm font-medium text-[#171717]">
                                      Batch {index + 1}
                                    </p>
                                    <p className="mt-1 text-xs text-[#666]">
                                      Expiry: {product.expiry_date ?? "-"}
                                    </p>
                                    <p className="text-xs text-[#666]">
                                      Stock: {product.quantity} {getStockUnitLabel(product.stock_unit, product.quantity)}
                                    </p>
                                    <div className="mt-2 flex flex-wrap items-center gap-2">
                                      {getStatusBadge(getStockLevel(product.quantity, thresholds))}
                                      {isExpiringSoon(product.expiry_date) ? (
                                        <span className="status-warning">Expiring Soon</span>
                                      ) : null}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </TableCell>
                          </TableRow>
                        ) : null}
                      </Fragment>
                    );
                  })
                )}
              </TableBody>
              </Table>
              <InventoryPagination
                currentPage={activeProductsPage}
                itemLabel="products"
                onPageChange={setCurrentProductsPage}
                totalCount={groupedProductsByStatus.length}
                totalPages={totalProductPages}
              />
            </>
          )}
        </div>

        <div id="inventory-archive" className="workspace-panel scroll-mt-6">
          <div className="mb-4 flex items-center justify-between">
            <div><h2 className="text-xl font-medium text-[#171717]">Archive</h2><p className="mt-1 text-sm text-[#666]">Archived products are hidden from active inventory and the dashboard.</p></div>
            <span className="rounded-[4px] bg-[#efebe6] px-4 py-3 text-sm text-[#171717]">{archivedProducts.length} archived</span>
          </div>
          <Table>
            <TableHeader><TableRow className="border-b border-white/40 hover:bg-transparent"><TableHead>Product</TableHead><TableHead>Category</TableHead><TableHead>Quantity</TableHead><TableHead>Archived</TableHead><TableHead>Comment</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
            <TableBody>{paginatedArchivedProducts.length === 0 ? <TableRow><TableCell colSpan={6} className="py-10 text-center text-[#686868]">No archived products.</TableCell></TableRow> : paginatedArchivedProducts.map((product) => <TableRow key={product.id} className="border-b border-white/25"><TableCell className="font-medium">{product.name}</TableCell><TableCell>{product.category}</TableCell><TableCell>{product.quantity} {getStockUnitLabel(product.stock_unit, product.quantity)}</TableCell><TableCell>{product.archived_at ? new Date(product.archived_at).toLocaleDateString() : "-"}</TableCell><TableCell>{product.archive_reason}</TableCell><TableCell className="text-right"><div className="flex justify-end gap-1"><Button type="button" variant="ghost" size="sm" onClick={() => setProductPendingRestore(product)} className="h-8 text-[#28634b] hover:text-[#28634b]">Restore</Button><Button type="button" variant="ghost" size="sm" onClick={() => setProductPendingDelete(product)} className="h-8 text-[#b34d4d]"><Trash2 className="mr-2 h-4 w-4" />Delete</Button></div></TableCell></TableRow>)}</TableBody>
          </Table>
          <InventoryPagination currentPage={activeArchivedProductsPage} itemLabel="archived products" onPageChange={setCurrentArchivedProductsPage} totalCount={archivedProducts.length} totalPages={totalArchivedPages} />
        </div>

        <div className="workspace-panel">
          <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-[#cf5a5a]" />
                <h2 className="text-xl font-medium text-[#171717]">Expired Products</h2>
              </div>
              <p className="mt-1 text-sm text-[#666]">
                Archive expired batches to remove them from active inventory.
              </p>
            </div>
            <div className="rounded-[4px] bg-[#efebe6] px-4 py-3 text-sm text-[#171717]">
              <p className="font-medium">{expiredProducts.length} expired batches</p>
              <p className="text-[#666]">{expiredUnits} stock counts marked expired</p>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-[#666]" />
            </div>
          ) : (
            <>
              <Table>
              <TableHeader>
                <TableRow className="border-b border-white/40 hover:bg-transparent">
                  <TableHead className="text-[#4c4c4c]">Product</TableHead>
                  <TableHead className="text-[#4c4c4c]">Category</TableHead>
                  <TableHead className="text-[#4c4c4c]">Quantity</TableHead>
                  <TableHead className="text-[#4c4c4c]">Expired On</TableHead>
                  <TableHead className="text-[#4c4c4c]">Status</TableHead>
                  <TableHead className="text-right text-[#4c4c4c]">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expiredProducts.length === 0 ? (
                  <TableRow className="border-white/0">
                    <TableCell colSpan={6} className="py-10 text-center text-[#686868]">
                      No expired products match the current filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedExpiredProducts.map((product) => (
                    <TableRow key={product.id} className="border-b border-white/25 hover:bg-white/15">
                      <TableCell className="font-medium text-[#171717]">{product.name}</TableCell>
                      <TableCell className="text-[#444]">{product.category}</TableCell>
                      <TableCell className="text-[#171717]">
                        {product.quantity} {getStockUnitLabel(product.stock_unit, product.quantity)}
                      </TableCell>
                      <TableCell className="text-[#444]">{product.expiry_date}</TableCell>
                      <TableCell>
                        <span className="status-low">Expired</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setProductPendingArchive(product)}
                          className="h-8 text-[#555] hover:bg-white/50"
                        >
                          <Archive className="mr-2 h-4 w-4" />
                          Archive
                        </Button>
=======
        <div className="chart-container overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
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
                {filteredProducts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                      No products found. Add your first product!
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredProducts.map((product: any) => (
                    <TableRow key={product.id} className="border-border hover:bg-muted/30">
                      <TableCell className="font-medium text-foreground">{product.name}</TableCell>
                      <TableCell className="text-muted-foreground">{product.category}</TableCell>
                      <TableCell className="text-foreground">{product.quantity}</TableCell>
                      <TableCell className="text-muted-foreground">{product.expiry_date || "—"}</TableCell>
                      <TableCell>{getStatusBadge(product.status)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => handleEdit(product)}>
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => deleteMutation.mutate(product.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
>>>>>>> d3b0dea0e894a87b4f42abd9e09c982def394129
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
<<<<<<< HEAD
              </Table>
              <InventoryPagination
                currentPage={activeExpiredProductsPage}
                itemLabel="expired batches"
                onPageChange={setCurrentExpiredProductsPage}
                totalCount={expiredProducts.length}
                totalPages={totalExpiredPages}
              />
            </>
          )}
        </div>
      </div>

      <AlertDialog
        open={Boolean(productPendingDelete)}
        onOpenChange={(open) => {
          if (!open && !deleteArchivedProductMutation.isPending) {
            setProductPendingDelete(null);
          }
        }}
      >
        <AlertDialogContent className="border-[#d9d2c9] bg-[#f7f4ef] text-[#171717]">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete archived product?</AlertDialogTitle>
            <AlertDialogDescription className="text-[#666]">
              {productPendingDelete
                ? `Permanently remove ${productPendingDelete.name}. Linked transactions will be retained and detached. Enter a reason to continue.`
                : "This action cannot be undone."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Input className="border-[#d9d2c9] bg-white text-[#171717] placeholder:text-[#777]" value={deleteReason} onChange={(event) => setDeleteReason(event.target.value)} placeholder="Required comment or reason" aria-label="Deletion reason" />
          <AlertDialogFooter>
            <AlertDialogCancel className="border-[#d9d2c9] bg-white text-[#171717] hover:bg-[#eee9e2] hover:text-[#171717]" disabled={deleteArchivedProductMutation.isPending}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-[#cf5a5a] text-white hover:bg-[#c55252] focus:text-white"
              disabled={!productPendingDelete || !deleteReason.trim() || deleteArchivedProductMutation.isPending}
              onClick={(event) => {
                event.preventDefault();

                if (!productPendingDelete) {
                  return;
                }

                deleteArchivedProductMutation.mutate({ product: productPendingDelete, reason: deleteReason });
              }}
            >
              {deleteArchivedProductMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete batch"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={Boolean(productPendingRestore)} onOpenChange={(open) => { if (!open) { setProductPendingRestore(null); setRestoreComment(""); } }}>
        <DialogContent className="border-[#d9d2c9] bg-[#f7f4ef] text-[#171717] sm:max-w-md">
          <DialogHeader><DialogTitle>Restore product?</DialogTitle><DialogDescription className="text-[#666]">{productPendingRestore?.name} will return to active inventory and the dashboard. Add a comment to continue.</DialogDescription></DialogHeader>
          <Input className="border-[#d9d2c9] bg-white text-[#171717] placeholder:text-[#777]" value={restoreComment} onChange={(event) => setRestoreComment(event.target.value)} placeholder="Required comment or reason" aria-label="Restore comment" />
          <DialogFooter><Button className="border-[#d9d2c9] bg-white text-[#171717] hover:bg-[#eee9e2] hover:text-[#171717]" variant="outline" onClick={() => { setProductPendingRestore(null); setRestoreComment(""); }}>Cancel</Button><Button className="bg-[#28634b] text-white hover:bg-[#20543e]" disabled={!restoreComment.trim() || restoreArchivedProductMutation.isPending} onClick={() => productPendingRestore && restoreArchivedProductMutation.mutate({ product: productPendingRestore, comment: restoreComment })}>Restore</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(productPendingArchive)} onOpenChange={(open) => { if (!open) { setProductPendingArchive(null); setArchiveReason(""); } }}>
        <DialogContent className="border-[#d9d2c9] bg-[#f7f4ef] text-[#171717] sm:max-w-md">
          <DialogHeader><DialogTitle>Archive product?</DialogTitle><DialogDescription className="text-[#666]">{productPendingArchive?.name} will be removed from active inventory and the dashboard. Provide a comment to continue.</DialogDescription></DialogHeader>
          <Input className="border-[#d9d2c9] bg-white text-[#171717] placeholder:text-[#777]" value={archiveReason} onChange={(event) => setArchiveReason(event.target.value)} placeholder="Required comment or reason" aria-label="Archive reason" />
          <DialogFooter><Button className="border-[#d9d2c9] bg-white text-[#171717] hover:bg-[#eee9e2] hover:text-[#171717]" variant="outline" onClick={() => { setProductPendingArchive(null); setArchiveReason(""); }}>Cancel</Button><Button className="bg-[#c45c5c] text-white hover:bg-[#b95151]" disabled={!archiveReason.trim() || archiveProductMutation.isPending} onClick={() => productPendingArchive && archiveProductMutation.mutate({ product: productPendingArchive, reason: archiveReason })}>Archive</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isThresholdDialogOpen} onOpenChange={setIsThresholdDialogOpen}>
        <DialogContent className="border-[#d9d2c9] bg-[#f7f4ef] text-[#171717] sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Stock thresholds</DialogTitle>
            <DialogDescription className="text-[#666]">Set the quantities that trigger inventory alerts. Out-of-stock items always alert at zero.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <label className="grid gap-2 text-sm font-medium">Critical stock (units)
              <Input className="border-[#d9d2c9] bg-white text-[#171717]" type="number" min="1" value={thresholdDraft.critical} onChange={(event) => setThresholdDraft((current) => ({ ...current, critical: Math.max(1, Number(event.target.value) || 1) }))} />
            </label>
            <label className="grid gap-2 text-sm font-medium">Low stock (units)
              <Input className="border-[#d9d2c9] bg-white text-[#171717]" type="number" min={thresholdDraft.critical + 1} value={thresholdDraft.low} onChange={(event) => setThresholdDraft((current) => ({ ...current, low: Math.max(current.critical + 1, Number(event.target.value) || current.critical + 1) }))} />
            </label>
            <label className="grid gap-2 text-sm font-medium">Expiring soon (days)
              <Input className="border-[#d9d2c9] bg-white text-[#171717]" type="number" min="1" value={thresholdDraft.expiryDays} onChange={(event) => setThresholdDraft((current) => ({ ...current, expiryDays: Math.max(1, Number(event.target.value) || 1) }))} />
            </label>
          </div>
          <DialogFooter>
            <Button className="border-[#d9d2c9] bg-white text-[#171717] hover:bg-[#eee9e2] hover:text-[#171717]" type="button" variant="outline" onClick={() => { setThresholdDraft(thresholds); setIsThresholdDialogOpen(false); }}>Cancel</Button>
            <Button type="button" onClick={() => { const next = { ...thresholdDraft, low: Math.max(thresholdDraft.low, thresholdDraft.critical + 1) }; setThresholds(next); setThresholdDraft(next); saveInventoryThresholds(user?.id, next); setIsThresholdDialogOpen(false); toast.success("Inventory thresholds saved."); }}>Save thresholds</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Product Group Confirmation Dialog */}
      <AlertDialog open={Boolean(productGroupPendingDelete)}>
        <AlertDialogContent className="text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete Product Batch?</AlertDialogTitle>
            <AlertDialogDescription className="text-white/90">
              {productGroupPendingDelete
                ? `This will permanently remove all ${productGroupPendingDelete.batchCount} batch(es) of ${productGroupPendingDelete.name} from inventory. Linked transactions will be kept, but detached from this product record.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={deleteProductGroupMutation.isPending}
              onClick={() => setProductGroupPendingDelete(null)}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-[#cf5a5a] text-white hover:bg-[#c55252]"
              disabled={!productGroupPendingDelete || deleteProductGroupMutation.isPending}
              onClick={(event) => {
                event.preventDefault();

                if (!productGroupPendingDelete) {
                  return;
                }

                deleteProductGroupMutation.mutate(productGroupPendingDelete);
              }}
            >
              {deleteProductGroupMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete batch"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
=======
            </Table>
          )}
        </div>
      </div>
>>>>>>> d3b0dea0e894a87b4f42abd9e09c982def394129
    </DashboardLayout>
  );
}
