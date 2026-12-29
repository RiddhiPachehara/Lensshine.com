-- Lensshine Functional Fixes Migration (non-destructive)
-- Run in Supabase SQL Editor if not applied automatically.

-- 1. Ensure products.stock is never negative and defaults cleanly to 0
UPDATE public.products SET stock = 0 WHERE stock IS NULL OR stock < 0;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'products_stock_non_negative'
  ) THEN
    ALTER TABLE public.products
      ADD CONSTRAINT products_stock_non_negative CHECK (stock >= 0);
  END IF;
END $$;

ALTER TABLE public.products
  ALTER COLUMN stock SET DEFAULT 0,
  ALTER COLUMN currency SET DEFAULT 'INR';

-- 2. Add audience array column for Men's / Women's / Kids' Eyewear filtering
--    Preserves all existing products; does NOT auto-classify products as unisex.
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS audience TEXT[] NOT NULL DEFAULT '{}'::TEXT[];

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'products_audience_valid'
  ) THEN
    ALTER TABLE public.products
      ADD CONSTRAINT products_audience_valid
      CHECK (audience <@ ARRAY['men', 'women', 'kids']::TEXT[]);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_products_audience ON public.products USING GIN (audience);

-- 3. Add separate payment_status and payment_method columns to orders
--    (keeps payment status strictly separate from order status; no fake transactions)
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS payment_method TEXT NOT NULL DEFAULT 'pay_later';

ALTER TABLE public.orders
  ALTER COLUMN currency SET DEFAULT 'INR',
  ALTER COLUMN status SET DEFAULT 'Pending';

-- 4. Ensure RLS policies support order placement (no fake payment required) & admin order management
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can manage all orders" ON public.orders;
CREATE POLICY "Admins can manage all orders" ON public.orders
  FOR ALL USING (public.is_lensshine_admin());

DROP POLICY IF EXISTS "Users can view their own orders" ON public.orders;
CREATE POLICY "Users can view their own orders" ON public.orders
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can manage all order items" ON public.order_items;
CREATE POLICY "Admins can manage all order items" ON public.order_items
  FOR ALL USING (public.is_lensshine_admin());

DROP POLICY IF EXISTS "Users can view their own order items" ON public.order_items;
CREATE POLICY "Users can view their own order items" ON public.order_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id AND o.user_id = auth.uid()
    )
  );

-- 5. Atomic order placement & stock decrement function
--    Validates positive stock, prevents negative inventory / overselling,
--    stores payment_status='pending' and NO payment transaction record.
CREATE OR REPLACE FUNCTION public.place_order_and_decrement_stock(
  p_shipping_address JSONB,
  p_items JSONB,
  p_currency TEXT DEFAULT 'INR'
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order_id UUID;
  v_total NUMERIC(12, 2) := 0;
  v_item JSONB;
  v_product_id UUID;
  v_qty INTEGER;
  v_price NUMERIC(12, 2);
  v_stock INTEGER;
  v_name TEXT;
BEGIN
  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Order must contain at least one item.';
  END IF;

  -- Lock products and validate stock + compute authoritative total from DB prices
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_product_id := (v_item->>'product_id')::UUID;
    v_qty := (v_item->>'quantity')::INTEGER;

    IF v_qty IS NULL OR v_qty <= 0 THEN
      RAISE EXCEPTION 'Invalid quantity for product %.', v_product_id;
    END IF;

    SELECT name, price, COALESCE(stock, 0)
      INTO v_name, v_price, v_stock
      FROM public.products
     WHERE id = v_product_id
       FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Product % not found.', v_product_id;
    END IF;

    IF v_stock < v_qty THEN
      RAISE EXCEPTION 'Insufficient stock for % (available: %, requested: %).', v_name, v_stock, v_qty;
    END IF;

    v_total := v_total + (v_price * v_qty);
  END LOOP;

  -- Create order with payment_status strictly pending (no payment transaction created)
  INSERT INTO public.orders (
    user_id,
    status,
    payment_status,
    payment_method,
    total_amount,
    currency,
    shipping_address,
    stripe_payment_intent_id
  ) VALUES (
    auth.uid(),
    'Pending',
    'pending',
    'pay_later',
    v_total,
    COALESCE(p_currency, 'INR'),
    COALESCE(p_shipping_address, '{}'::JSONB) || jsonb_build_object(
      'payment_status', 'Pending',
      'payment_method', 'Pay Later / Cash on Delivery'
    ),
    NULL
  )
  RETURNING id INTO v_order_id;

  -- Insert order items and decrement stock safely
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_product_id := (v_item->>'product_id')::UUID;
    v_qty := (v_item->>'quantity')::INTEGER;

    SELECT price INTO v_price FROM public.products WHERE id = v_product_id;

    INSERT INTO public.order_items (order_id, product_id, quantity, price)
    VALUES (v_order_id, v_product_id, v_qty, v_price);

    UPDATE public.products
       SET stock = stock - v_qty,
           updated_at = now()
     WHERE id = v_product_id
       AND stock >= v_qty;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Stock update conflict for product %.', v_product_id;
    END IF;
  END LOOP;

  RETURN v_order_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.place_order_and_decrement_stock(JSONB, JSONB, TEXT) TO anon, authenticated;
