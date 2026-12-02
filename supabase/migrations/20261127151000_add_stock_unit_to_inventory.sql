ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS stock_unit TEXT NOT NULL DEFAULT 'piece';

ALTER TABLE public.transactions
ADD COLUMN IF NOT EXISTS stock_unit TEXT NOT NULL DEFAULT 'piece';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'products_stock_unit_check'
      AND conrelid = 'public.products'::regclass
  ) THEN
    ALTER TABLE public.products
    ADD CONSTRAINT products_stock_unit_check
    CHECK (stock_unit IN ('piece', 'bundle'));
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'transactions_stock_unit_check'
      AND conrelid = 'public.transactions'::regclass
  ) THEN
    ALTER TABLE public.transactions
    ADD CONSTRAINT transactions_stock_unit_check
    CHECK (stock_unit IN ('piece', 'bundle'));
  END IF;
END $$;
