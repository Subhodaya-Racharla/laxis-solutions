-- Run once in the Supabase SQL Editor, AFTER the secure admin login is live.
-- Removes every public rule on leads and orders, so customer details can only
-- be read or written by the website's own server. No data is deleted.
-- Products stay publicly readable when visible, and nothing else.

ALTER TABLE leads    ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders   ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE p RECORD;
BEGIN
  FOR p IN
    SELECT policyname, tablename FROM pg_policies
    WHERE schemaname = 'public' AND tablename IN ('leads', 'orders', 'products')
  LOOP
    EXECUTE format('DROP POLICY %I ON public.%I', p.policyname, p.tablename);
  END LOOP;
END $$;

CREATE POLICY "Public can view visible products"
  ON products FOR SELECT
  USING (visible = true);
