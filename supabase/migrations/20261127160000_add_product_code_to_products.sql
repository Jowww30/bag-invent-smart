CREATE SEQUENCE IF NOT EXISTS public.products_product_code_seq
  MINVALUE 1
  MAXVALUE 999999999999
  START WITH 1;

ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS product_code TEXT;

WITH product_groups AS (
  SELECT DISTINCT
    user_id,
    lower(btrim(name)) AS normalized_name,
    lower(btrim(category)) AS normalized_category,
    stock_unit
  FROM public.products
  WHERE product_code IS NULL
),
assigned_product_codes AS (
  SELECT
    product_groups.user_id,
    product_groups.normalized_name,
    product_groups.normalized_category,
    product_groups.stock_unit,
    COALESCE(
      (
        SELECT existing_product.product_code
        FROM public.products AS existing_product
        WHERE existing_product.user_id = product_groups.user_id
          AND lower(btrim(existing_product.name)) = product_groups.normalized_name
          AND lower(btrim(existing_product.category)) = product_groups.normalized_category
          AND existing_product.stock_unit = product_groups.stock_unit
          AND existing_product.product_code IS NOT NULL
        LIMIT 1
      ),
      lpad(nextval('public.products_product_code_seq')::text, 12, '0')
    ) AS product_code
  FROM product_groups
)
UPDATE public.products AS product
SET product_code = assigned_product_codes.product_code
FROM assigned_product_codes
WHERE product.product_code IS NULL
  AND product.user_id = assigned_product_codes.user_id
  AND lower(btrim(product.name)) = assigned_product_codes.normalized_name
  AND lower(btrim(product.category)) = assigned_product_codes.normalized_category
  AND product.stock_unit = assigned_product_codes.stock_unit;

ALTER TABLE public.products
ALTER COLUMN product_code SET DEFAULT lpad(nextval('public.products_product_code_seq')::text, 12, '0');

ALTER TABLE public.products
ALTER COLUMN product_code SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'products_product_code_check'
      AND conrelid = 'public.products'::regclass
  ) THEN
    ALTER TABLE public.products
    ADD CONSTRAINT products_product_code_check
    CHECK (product_code ~ '^[0-9]{1,12}$');
  END IF;
END $$;

GRANT USAGE, SELECT ON SEQUENCE public.products_product_code_seq TO authenticated, service_role;

UPDATE public.transactions AS transaction
SET reference = product.product_code
FROM public.products AS product
WHERE transaction.product_id = product.id;
