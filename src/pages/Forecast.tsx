<<<<<<< HEAD
import { useEffect, useMemo, useRef, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import {
  Brain,
  CalendarDays,
  Clock,
  Clock3,
  Download,
  Loader2,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { useAuthContext } from "@/contexts/AuthContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ensureDemoInventoryAndTransactions,
  isMissingTransactionsTableError,
} from "@/lib/demoData";
import {
  buildInsights,
  buildDemandPlanningResult,
  buildMockTransactions,
  buildWasteAlerts,
  buildWasteTips,
  calculateSalesTrends,
  formatCurrency,
  generateForecastData,
  mapTransactionsToForecastData,
  type ForecastConfidence,
} from "@/lib/forecastInsights";
import { getStockUnitLabel } from "@/lib/stockUnits";

type Product = Tables<"products">;
type Transaction = Tables<"transactions">;
const EMPTY_TRANSACTIONS: Transaction[] = [];

const demandLevelStyles = {
  "High demand": "bg-[#d7f6e3] text-[#2f7b54]",
  "Medium demand": "bg-[#fff2ab] text-[#8a6b08]",
  "Low demand": "bg-[#ffd9d9] text-primary",
} as const;

const stockDecisionStyles = {
  "Increase stock": "bg-[#d7f6e3] text-[#2f7b54]",
  "Maintain stock": "bg-[#fff2ab] text-[#8a6b08]",
  "Reduce stock": "bg-[#ffd9d9] text-primary",
} as const;

const confidenceStyles: Record<ForecastConfidence, string> = {
  high: "bg-[#d7f6e3] text-[#2f7b54]",
  low: "bg-[#ffd9d9] text-primary",
  medium: "bg-[#fff2ab] text-[#8a6b08]",
};

export default function Forecast() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [forecastVersion, setForecastVersion] = useState(0);
  const [isSeeding, setIsSeeding] = useState(false);
  const forecastContentRef = useRef<HTMLDivElement | null>(null);

  const { user } = useAuthContext();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!user) return;

    let active = true;

    const seedDemoData = async () => {
      setIsSeeding(true);

      try {
        const result = await ensureDemoInventoryAndTransactions(user.id);

        if (!active) return;

        if (result.seededProducts || result.seededTransactions) {
          queryClient.invalidateQueries({ queryKey: ["products", user.id] });
          queryClient.invalidateQueries({ queryKey: ["transactions", user.id] });
        }
      } catch (error) {
        if (!active) return;
        toast.error(error instanceof Error ? error.message : "Failed to load forecast data");
      } finally {
        if (active) setIsSeeding(false);
      }
    };

    seedDemoData();

    return () => {
      active = false;
    };
  }, [queryClient, user]);

  const {
    data: products = [],
    error: productsError,
    isLoading: isProductsLoading,
  } = useQuery<Product[]>({
    queryKey: ["products", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("user_id", user!.id)
        .order("name", { ascending: true });

      if (error) throw error;
      return data;
    },
  });

  const {
    data: transactionResult,
    error: transactionsError,
    isLoading: isTransactionsLoading,
  } = useQuery<{ items: Transaction[]; source: "db" | "mock" }>({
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
  const usingMockTransactions = transactionResult?.source === "mock";

  const categories = useMemo(() => {
    const options = new Set<string>(["All"]);
    products.forEach((product) => {
      if (product.category.trim()) options.add(product.category);
    });
    return Array.from(options);
  }, [products]);

  useEffect(() => {
    if (!categories.includes(selectedCategory)) {
      setSelectedCategory("All");
    }
  }, [categories, selectedCategory]);

  const mappedTransactions = useMemo(
    () => mapTransactionsToForecastData(products, transactions),
    [products, transactions],
  );

  const scopedProducts = useMemo(
    () =>
      selectedCategory === "All"
        ? products
        : products.filter((product) => product.category === selectedCategory),
    [products, selectedCategory],
  );

  const scopedTransactions = useMemo(
    () =>
      selectedCategory === "All"
        ? mappedTransactions
        : mappedTransactions.filter((transaction) => transaction.category === selectedCategory),
    [mappedTransactions, selectedCategory],
  );

  const salesByProduct = useMemo(() => {
    const totals = new Map<string, { amount: number; quantity: number }>();

    scopedTransactions
      .filter((transaction) => transaction.type === "sale")
      .forEach((transaction) => {
        const currentValue = totals.get(transaction.product_name) ?? { amount: 0, quantity: 0 };
        totals.set(transaction.product_name, {
          amount: currentValue.amount + transaction.amount,
          quantity: currentValue.quantity + transaction.quantity,
        });
      });

    return totals;
  }, [scopedTransactions]);

  const topSeller = useMemo(() => {
    const [name, totals] =
      [...salesByProduct.entries()].sort((left, right) => right[1].quantity - left[1].quantity)[0] ??
      [];

    if (!name || !totals) return undefined;
    return { name, quantity: totals.quantity };
  }, [salesByProduct]);

  const lowStockProduct = useMemo(
    () =>
      [...scopedProducts]
        .filter((product) => product.quantity <= 10)
        .sort(
          (left, right) =>
            (salesByProduct.get(right.name)?.quantity ?? 0) -
            (salesByProduct.get(left.name)?.quantity ?? 0),
        )[0],
    [salesByProduct, scopedProducts],
  );

  const overstockProduct = useMemo(
    () =>
      [...scopedProducts]
        .filter((product) => product.quantity >= 20)
        .sort(
          (left, right) =>
            (salesByProduct.get(left.name)?.quantity ?? 0) -
            (salesByProduct.get(right.name)?.quantity ?? 0),
        )[0],
    [salesByProduct, scopedProducts],
  );

  const wasteAlerts = useMemo(() => buildWasteAlerts(scopedProducts), [scopedProducts]);
  const salesTrends = useMemo(() => calculateSalesTrends(scopedTransactions), [scopedTransactions]);
  const forecastData = useMemo(
    () => generateForecastData(scopedTransactions, salesTrends.growth + forecastVersion),
    [forecastVersion, salesTrends.growth, scopedTransactions],
  );
  const aiInsights = useMemo(
    () =>
      buildInsights({
        expiryAlerts: wasteAlerts,
        lowStockProduct,
        overstockProduct,
        salesTrends,
        selectedCategory,
        topSellerName: topSeller?.name,
        topSellerUnits: topSeller?.quantity,
      }),
    [lowStockProduct, overstockProduct, salesTrends, selectedCategory, topSeller, wasteAlerts],
  );
  const wasteTips = useMemo(
    () => buildWasteTips({ expiryAlerts: wasteAlerts, lowStockProduct, overstockProduct }),
    [lowStockProduct, overstockProduct, wasteAlerts],
  );
  const demandPlanning = useMemo(
    () =>
      buildDemandPlanningResult({
        periodDays: 7,
        products: scopedProducts,
        transactions: scopedTransactions,
      }),
    [scopedProducts, scopedTransactions],
  );

  const isLoading = isProductsLoading || isTransactionsLoading || isSeeding;
  const hasLoadError = Boolean(productsError || transactionsError);
  const GrowthIcon = salesTrends.growth >= 0 ? TrendingUp : TrendingDown;

  const handleExportPDF = async () => {
    if (!forecastContentRef.current) {
      toast.error("Nothing is ready to export yet.");
      return;
    }

    const canvas = await html2canvas(forecastContentRef.current, {
      backgroundColor: "#fbfaf7",
      scale: 2,
    });

    const document = new jsPDF({ format: "a4", unit: "mm" });
    const pageWidth = document.internal.pageSize.getWidth();
    const pageHeight = document.internal.pageSize.getHeight();
    const horizontalMargin = 10;
    const topMargin = 12;
    const imageWidth = pageWidth - horizontalMargin * 2;
    const imageHeight = (canvas.height * imageWidth) / canvas.width;
    const imageData = canvas.toDataURL("image/png");

    document.setFontSize(18);
    document.text("AI Demand Forecasting", horizontalMargin, topMargin);
    document.setFontSize(10);
    document.setTextColor(95, 90, 86);
    document.text(`Category filter: ${selectedCategory}`, horizontalMargin, topMargin + 6);
    document.text(`Generated: ${new Date().toLocaleDateString()}`, horizontalMargin, topMargin + 11);

    const contentTopY = topMargin + 15;
    let remainingImageHeight = imageHeight - (pageHeight - contentTopY);
    let imagePositionY = contentTopY;

    document.addImage(
      imageData,
      "PNG",
      horizontalMargin,
      contentTopY,
      imageWidth,
      imageHeight,
    );
    remainingImageHeight -= pageHeight - contentTopY;

    while (remainingImageHeight > 0) {
      document.addPage();
      imagePositionY -= pageHeight - topMargin;
      document.addImage(
        imageData,
        "PNG",
        horizontalMargin,
        imagePositionY,
        imageWidth,
        imageHeight,
      );
      remainingImageHeight -= pageHeight - topMargin;
    }

    document.save(`bag-invent-forecast-${selectedCategory.toLowerCase().replace(/\s+/g, "-")}.pdf`);
  };

  return (
    <DashboardLayout pageLabel="AI Demand Forecasting">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <h1 className="text-[2rem] font-medium text-[#171717]">AI Demand Forecasting</h1>
          <div className="flex flex-wrap gap-3">
            <Button
              className="h-10 rounded-[4px] bg-[#d8d8d8] px-5 text-[#171717] hover:bg-[#cccccc]"
              onClick={handleExportPDF}
              disabled={isLoading || hasLoadError}
            >
              <Download className="mr-2 h-4 w-4" />
              Export PDF
            </Button>
            <Button
              className="h-10 rounded-[4px] bg-primary px-5 text-white hover:bg-primary/90"
              onClick={() => setForecastVersion((currentValue) => currentValue + 1)}
              disabled={isLoading || hasLoadError}
            >
              <Brain className="mr-2 h-4 w-4" />
              Refresh Forecast
            </Button>
          </div>
        </div>

        {hasLoadError ? (
          <div className="workspace-card-soft text-sm text-primary">
            Forecast data could not be loaded. Refresh after your inventory and transactions
            tables are available.
          </div>
        ) : null}

        {isLoading ? (
          <div className="workspace-panel">
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-[#666]" />
            </div>
          </div>
        ) : (
          <div ref={forecastContentRef} className="space-y-6">
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              <div className="workspace-panel">
                <h2 className="text-lg font-medium text-[#171717]">AI Insight Summary</h2>
                <div className="mt-4 space-y-4 text-sm text-[#333]">
                  {aiInsights.map((insight) => (
                    <div key={insight.text} className="space-y-1">
                      <p className="leading-6">{insight.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="workspace-panel">
                <h2 className="text-lg font-medium text-[#171717]">Sales Trends</h2>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-[4px] bg-[#efebe6] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.16em] text-[#666]">Weekly Growth</p>
                        <p className="mt-2 text-2xl font-medium text-[#171717]">
                          {salesTrends.growth >= 0 ? "+" : ""}
                          {salesTrends.growth}%
                        </p>
                      </div>
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-full ${
                          salesTrends.growth >= 0
                            ? "bg-[#d7f6e3] text-[#2f7b54]"
                            : "bg-[#ffd9d9] text-primary"
                        }`}
                      >
                        <GrowthIcon className="h-5 w-5" />
                      </span>
                    </div>
                  </div>

                  <div className="rounded-[4px] bg-[#efebe6] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.16em] text-[#666]">Best Day</p>
                        <p className="mt-2 text-2xl font-medium text-[#171717]">
                          {salesTrends.bestDay}
                        </p>
                      </div>
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#dce8ff] text-[#2d63c8]">
                        <CalendarDays className="h-5 w-5" />
                      </span>
                    </div>
                  </div>

                  <div className="rounded-[4px] bg-[#efebe6] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.16em] text-[#666]">Peak Hour</p>
                        <p className="mt-2 text-2xl font-medium text-[#171717]">
                          {salesTrends.peakHour}
                        </p>
                      </div>
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ffe8c8] text-[#c57a17]">
                        <Clock3 className="h-5 w-5" />
                      </span>
                    </div>
                  </div>

                  <div className="rounded-[4px] bg-[#efebe6] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.16em] text-[#666]">Avg. Basket</p>
                        <p className="mt-2 text-2xl font-medium text-[#171717]">
                          {formatCurrency(salesTrends.avgBasket)}
                        </p>
                      </div>
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#d7f6e3] text-[#2f7b54]">
                        <Wallet className="h-5 w-5" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="workspace-panel">
                <h2 className="text-lg font-medium text-[#171717]">Waste Alerts</h2>
                <div className="mt-4 space-y-4">
                  {wasteAlerts.length === 0 ? (
                    <p className="text-sm text-[#666]">
                      No products are currently nearing expiry in the selected inventory scope.
                    </p>
                  ) : (
                    wasteAlerts.map((alert) => (
                      <div key={`${alert.product}-${alert.expiry}`} className="space-y-1">
                        <p className="text-sm text-[#333]">
                          {alert.product} ({alert.quantity}{" "}
                          {getStockUnitLabel(alert.stockUnit, alert.quantity)})
                        </p>
                        <p className="text-xs text-[#c45c5c]">Expires in {alert.expiry}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="workspace-panel">
              <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <h2 className="text-lg font-medium text-[#171717]">30-Day Demand Forecast</h2>
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={
                        selectedCategory === category
                          ? "rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-white"
                          : "rounded-full bg-[#efebe6] px-4 py-1.5 text-xs font-medium text-[#171717]"
                      }
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>
              <div className="h-[340px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={forecastData}>
                    <CartesianGrid stroke="#979797" strokeDasharray="0" vertical={false} />
                    <XAxis dataKey="day" stroke="#3a3a3a" fontSize={11} tickLine={false} />
                    <YAxis stroke="#3a3a3a" fontSize={11} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#f7f4ef",
                        border: "1px solid #d8cfc4",
                        borderRadius: "4px",
                        color: "#171717",
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="predicted"
                      name="Predicted Demand"
                      stroke="#5642a5"
                      strokeWidth={2.5}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="historical"
                      name="Average"
                      stroke="#58c85c"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="workspace-panel">
              <h2 className="text-lg font-medium text-[#171717]">Key Insights</h2>
              <div className="mt-4 space-y-3">
                {demandPlanning.insights.map((insight) => (
                  <div key={insight} className="workspace-card-soft">
                    <p className="text-sm leading-6 text-[#333]">{insight}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="workspace-panel">
              <div className="mb-4 flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h2 className="text-lg font-medium text-[#171717]">
                    Demand Forecast By Product
                  </h2>
                  <p className="text-sm text-[#666]">
                    Forecast horizon: next {demandPlanning.periodDays} days
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[920px] border-collapse">
                  <thead>
                    <tr className="border-b border-white/40 text-left">
                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#555]">
                        Product
                      </th>
                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#555]">
                        Category
                      </th>
                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#555]">
                        Forecast
                      </th>
                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#555]">
                        Trend
                      </th>
                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#555]">
                        Demand
                      </th>
                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#555]">
                        Action
                      </th>
                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#555]">
                        Inventory
                      </th>
                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#555]">
                        Coverage
                      </th>
                      <th className="px-3 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#555]">
                        Confidence
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {demandPlanning.productForecasts.map((forecast) => (
                      <tr key={forecast.productId} className="border-b border-white/20 align-top">
                        <td className="px-3 py-4">
                          <p className="font-medium text-[#171717]">{forecast.productName}</p>
                          <p className="mt-1 text-xs text-[#666]">
                            {forecast.reasoning}
                          </p>
                        </td>
                        <td className="px-3 py-4 text-sm text-[#333]">{forecast.category}</td>
                        <td className="px-3 py-4">
                          <p className="font-medium text-[#171717]">
                            {forecast.forecastNextPeriod} units
                          </p>
                          <p className="text-xs text-[#666]">
                            {forecast.forecastDailyAverage}/day
                          </p>
                        </td>
                        <td className="px-3 py-4 text-sm text-[#333]">
                          {forecast.trendPct >= 0 ? "+" : ""}
                          {forecast.trendPct}%
                        </td>
                        <td className="px-3 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${demandLevelStyles[forecast.demandLevel]}`}
                          >
                            {forecast.demandLevel}
                          </span>
                        </td>
                        <td className="px-3 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${stockDecisionStyles[forecast.stockDecision]}`}
                          >
                            {forecast.stockDecision}
                          </span>
                        </td>
                        <td className="px-3 py-4 text-sm text-[#333]">
                          {forecast.currentInventory ?? "N/A"}
                        </td>
                        <td className="px-3 py-4 text-sm text-[#333]">
                          {forecast.inventoryCoverageDays !== null
                            ? `${forecast.inventoryCoverageDays} days`
                            : "N/A"}
                        </td>
                        <td className="px-3 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-medium uppercase ${confidenceStyles[forecast.confidence]}`}
                          >
                            {forecast.confidence}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              <div className="workspace-panel">
                <h2 className="text-lg font-medium text-[#171717]">Top Products To BUY MORE</h2>
                <div className="mt-4 space-y-3">
                  {demandPlanning.buyMore.length === 0 ? (
                    <div className="workspace-card-soft">
                      <p className="text-sm text-[#555]">
                        No urgent restock candidates were identified from the current forecast.
                      </p>
                    </div>
                  ) : (
                    demandPlanning.buyMore.map((item) => (
                      <div key={item.productName} className="workspace-card-soft">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-medium text-[#171717]">{item.productName}</p>
                            <p className="mt-1 text-sm text-[#555]">
                              {item.reason}
                            </p>
                          </div>
                          <span className="rounded-full bg-[#d7f6e3] px-3 py-1 text-xs font-medium text-[#2f7b54]">
                            Buy More
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="workspace-panel">
                <h2 className="text-lg font-medium text-[#171717]">Top Products To BUY LESS</h2>
                <div className="mt-4 space-y-3">
                  {demandPlanning.buyLess.length === 0 ? (
                    <div className="workspace-card-soft">
                      <p className="text-sm text-[#555]">
                        No clear reduction candidates were identified from the current forecast.
                      </p>
                    </div>
                  ) : (
                    demandPlanning.buyLess.map((item) => (
                      <div key={item.productName} className="workspace-card-soft">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-medium text-[#171717]">{item.productName}</p>
                            <p className="mt-1 text-sm text-[#555]">
                              {item.reason}
                            </p>
                          </div>
                          <span className="rounded-full bg-[#ffd9d9] px-3 py-1 text-xs font-medium text-primary">
                            Buy Less
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1">
              <div className="workspace-panel">
                <div className="mb-4 flex items-center gap-3">
                  <Clock className="h-5 w-5 text-[#666]" />
                  <h2 className="text-lg font-medium text-[#171717]">Waste Prevention Tips</h2>
                </div>
                <div className="space-y-5">
                  {wasteTips.map((item) => (
                    <div key={item.tip}>
                      <p className="font-medium text-[#171717]">{item.tip}</p>
                      <p className="mt-1 text-sm text-[#555]">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
=======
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
>>>>>>> d3b0dea0e894a87b4f42abd9e09c982def394129
