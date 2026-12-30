-- PostgreSQL Row-Level Security (RLS) policies for /my-farm & multi-role access
-- Set per-request session settings inside Prisma transactions:
--   SET LOCAL app.current_user_id = '<uuid>';
--   SET LOCAL app.current_user_role = 'FARMER' | 'SUPER_ADMIN' | 'LAB_TECH' | 'AGRONOMIST' | 'DISPATCHER';
--   SET LOCAL app.current_user_phone = '<10-digit-phone>';

ALTER TABLE soil_water_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS farmer_own_soil_reports ON soil_water_reports;
CREATE POLICY farmer_own_soil_reports ON soil_water_reports
  FOR SELECT
  USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'LAB_TECH', 'AGRONOMIST')
    OR (
      farmer_id::text = current_setting('app.current_user_id', true)
      AND status = 'PUBLISHED'
    )
  );

DROP POLICY IF EXISTS farmer_own_orders ON orders;
CREATE POLICY farmer_own_orders ON orders
  FOR SELECT
  USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'DISPATCHER', 'AGRONOMIST')
    OR buyer_whatsapp = current_setting('app.current_user_phone', true)
  );
