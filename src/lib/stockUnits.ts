export type StockUnit = "piece" | "bundle";

export const isStockUnit = (value: string): value is StockUnit =>
  value === "piece" || value === "bundle";

export const getStockUnitLabel = (unit: string, quantity: number) => {
  const singular = unit === "bundle" ? "bundle" : "piece";
  return quantity === 1 ? singular : `${singular}s`;
};

export const getStockUnitOptionLabel = (unit: string) =>
  unit === "bundle" ? "Bundles" : "Pieces";
