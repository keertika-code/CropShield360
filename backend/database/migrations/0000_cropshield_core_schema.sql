
-- =========================================================
-- CropShield 360 core schema
-- =========================================================
CREATE TYPE public.app_role AS ENUM ('admin', 'farmer', 'company');

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

-- ---------- profiles ----------
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT 'Kisan',
  email text,
  phone text,
  persona text NOT NULL DEFAULT 'farmer' CHECK (persona IN ('farmer','corporate','expert','fpo')),
  village text DEFAULT 'Taraori',
  district text DEFAULT 'Karnal',
  state text DEFAULT 'Haryana',
  landholding_acres numeric(8,2) DEFAULT 8.5,
  kcc_account text,
  avatar_url text,
  points integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.profiles TO authenticated;
GRANT INSERT (id, full_name, email, phone, persona, village, district, state, landholding_acres, kcc_account, avatar_url) ON public.profiles TO authenticated;
GRANT UPDATE (full_name, phone, persona, village, district, state, landholding_acres, kcc_account, avatar_url) ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------- user_roles ----------
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

-- ---------- crops ----------
CREATE TABLE public.crops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  variety text,
  acres numeric(8,2) NOT NULL DEFAULT 1 CHECK (acres > 0),
  growth_stage text DEFAULT 'Vegetative',
  stage_progress integer NOT NULL DEFAULT 50 CHECK (stage_progress BETWEEN 0 AND 100),
  expected_yield_q numeric(10,2) DEFAULT 0,
  available_q numeric(10,2) DEFAULT 0,
  expected_harvest_date date,
  expected_price numeric(10,2) DEFAULT 0,
  quality_grade text DEFAULT 'Grade A',
  farming_method text DEFAULT 'Conventional',
  location text,
  lat double precision,
  lng double precision,
  health_status text DEFAULT 'Good',
  damage_percent numeric(5,2) NOT NULL DEFAULT 0 CHECK (damage_percent BETWEEN 0 AND 100),
  last_sprayed_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_crops_user ON public.crops(user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.crops TO authenticated;
GRANT ALL ON public.crops TO service_role;
ALTER TABLE public.crops ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own crops select" ON public.crops FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Own crops insert" ON public.crops FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own crops update" ON public.crops FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own crops delete" ON public.crops FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE TRIGGER trg_crops_updated BEFORE UPDATE ON public.crops FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------- action_items ----------
CREATE TABLE public.action_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 400),
  urgency text DEFAULT 'Today',
  type text DEFAULT 'General',
  tag text DEFAULT 'Task',
  estimated_cost numeric(12,2) NOT NULL DEFAULT 0,
  is_completed boolean NOT NULL DEFAULT false,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_actions_user ON public.action_items(user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.action_items TO authenticated;
GRANT ALL ON public.action_items TO service_role;
ALTER TABLE public.action_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own actions select" ON public.action_items FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Own actions insert" ON public.action_items FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own actions update" ON public.action_items FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own actions delete" ON public.action_items FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ---------- ledger_entries (Kheti Khata) ----------
CREATE TABLE public.ledger_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  entry_date date NOT NULL DEFAULT current_date,
  type text NOT NULL CHECK (type IN ('income','expense')),
  category text NOT NULL DEFAULT 'General',
  amount numeric(12,2) NOT NULL CHECK (amount >= 0),
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_ledger_user ON public.ledger_entries(user_id, entry_date DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ledger_entries TO authenticated;
GRANT ALL ON public.ledger_entries TO service_role;
ALTER TABLE public.ledger_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own ledger select" ON public.ledger_entries FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Own ledger insert" ON public.ledger_entries FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own ledger update" ON public.ledger_entries FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own ledger delete" ON public.ledger_entries FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ---------- farm_photos ----------
CREATE TABLE public.farm_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  title text NOT NULL DEFAULT 'Field Inspection Photo',
  parcel text,
  category text DEFAULT 'Crop Inspection',
  image_url text,
  storage_path text,
  notes text,
  diagnostic_result text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_photos_user ON public.farm_photos(user_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.farm_photos TO authenticated;
GRANT ALL ON public.farm_photos TO service_role;
ALTER TABLE public.farm_photos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own photos select" ON public.farm_photos FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Own photos insert" ON public.farm_photos FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own photos delete" ON public.farm_photos FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ---------- buyer_demands (shared marketplace) ----------
CREATE TABLE public.buyer_demands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_by uuid,
  buyer_name text NOT NULL,
  buyer_type text DEFAULT 'Corporate Buyer',
  is_verified boolean NOT NULL DEFAULT false,
  verification_badge text,
  crop_name text NOT NULL,
  variety text,
  quality_grade text DEFAULT 'Grade A',
  required_q numeric(12,2) NOT NULL CHECK (required_q > 0),
  fulfilled_q numeric(12,2) NOT NULL DEFAULT 0,
  price_min numeric(10,2) NOT NULL DEFAULT 0,
  price_max numeric(10,2) NOT NULL DEFAULT 0,
  required_by date,
  delivery_location text,
  max_radius_km integer DEFAULT 100,
  organic_preferred boolean NOT NULL DEFAULT false,
  payment_terms text,
  contact_person text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.buyer_demands TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.buyer_demands TO authenticated;
GRANT ALL ON public.buyer_demands TO service_role;
ALTER TABLE public.buyer_demands ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can browse demands" ON public.buyer_demands FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Signed-in users post demands" ON public.buyer_demands FOR INSERT TO authenticated WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Owners or admins update demands" ON public.buyer_demands FOR UPDATE TO authenticated
  USING (auth.uid() = created_by OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (auth.uid() = created_by OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Owners or admins delete demands" ON public.buyer_demands FOR DELETE TO authenticated
  USING (auth.uid() = created_by OR public.has_role(auth.uid(), 'admin'));

-- Non-admins cannot self-verify a demand
CREATE OR REPLACE FUNCTION public.guard_demand_verification()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.has_role(auth.uid(), 'admin') THEN
    IF TG_OP = 'INSERT' THEN
      NEW.is_verified := false;
      NEW.verification_badge := 'Pending Admin Verification';
    ELSIF NEW.is_verified IS DISTINCT FROM OLD.is_verified THEN
      NEW.is_verified := OLD.is_verified;
      NEW.verification_badge := OLD.verification_badge;
    END IF;
  END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER trg_guard_demand BEFORE INSERT OR UPDATE ON public.buyer_demands FOR EACH ROW EXECUTE FUNCTION public.guard_demand_verification();

-- ---------- deal_offers ----------
CREATE TABLE public.deal_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id uuid NOT NULL DEFAULT auth.uid(),
  demand_id uuid REFERENCES public.buyer_demands(id) ON DELETE SET NULL,
  buyer_name text NOT NULL,
  crop_name text NOT NULL,
  offered_quantity numeric(12,2) NOT NULL CHECK (offered_quantity > 0),
  offered_price numeric(10,2) NOT NULL CHECK (offered_price > 0),
  delivery_location text,
  distance_km numeric(8,2) DEFAULT 0,
  transport_cost numeric(12,2) DEFAULT 0,
  net_earnings numeric(14,2) DEFAULT 0,
  match_score integer DEFAULT 0,
  status text NOT NULL DEFAULT 'offer_sent' CHECK (status IN ('offer_sent','accepted','rejected','completed')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_offers_farmer ON public.deal_offers(farmer_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.deal_offers TO authenticated;
GRANT ALL ON public.deal_offers TO service_role;
ALTER TABLE public.deal_offers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Farmer or buyer views offers" ON public.deal_offers FOR SELECT TO authenticated USING (
  auth.uid() = farmer_id OR EXISTS (SELECT 1 FROM public.buyer_demands d WHERE d.id = demand_id AND d.created_by = auth.uid())
);
CREATE POLICY "Farmer creates offers" ON public.deal_offers FOR INSERT TO authenticated WITH CHECK (auth.uid() = farmer_id);
CREATE POLICY "Farmer or buyer updates offers" ON public.deal_offers FOR UPDATE TO authenticated USING (
  auth.uid() = farmer_id OR EXISTS (SELECT 1 FROM public.buyer_demands d WHERE d.id = demand_id AND d.created_by = auth.uid())
);
CREATE POLICY "Farmer deletes offers" ON public.deal_offers FOR DELETE TO authenticated USING (auth.uid() = farmer_id);

-- ---------- group_pools + pool_members ----------
CREATE TABLE public.group_pools (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  crop text NOT NULL,
  buyer_name text NOT NULL,
  target_q numeric(12,2) NOT NULL CHECK (target_q > 0),
  base_q numeric(12,2) NOT NULL DEFAULT 0,
  base_farmers integer NOT NULL DEFAULT 0,
  offered_rate numeric(10,2) NOT NULL,
  deadline date,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.group_pools TO anon;
GRANT SELECT ON public.group_pools TO authenticated;
GRANT ALL ON public.group_pools TO service_role;
ALTER TABLE public.group_pools ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view pools" ON public.group_pools FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.pool_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pool_id uuid NOT NULL REFERENCES public.group_pools(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  quintals numeric(12,2) NOT NULL CHECK (quintals > 0),
  joined_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (pool_id, user_id)
);
GRANT SELECT ON public.pool_members TO authenticated;
GRANT ALL ON public.pool_members TO service_role;
ALTER TABLE public.pool_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own pool membership" ON public.pool_members FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- Aggregated pool view (totals across all members, no member identities exposed)
CREATE OR REPLACE FUNCTION public.get_pools()
RETURNS TABLE (id uuid, crop text, buyer_name text, target_q numeric, current_q numeric, committed_farmers integer, offered_rate numeric, deadline date, my_quintals numeric)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p.id, p.crop, p.buyer_name, p.target_q,
         LEAST(p.target_q, p.base_q + COALESCE(SUM(m.quintals), 0)) AS current_q,
         (p.base_farmers + COUNT(m.id))::integer AS committed_farmers,
         p.offered_rate, p.deadline,
         MAX(CASE WHEN m.user_id = auth.uid() THEN m.quintals END) AS my_quintals
  FROM public.group_pools p
  LEFT JOIN public.pool_members m ON m.pool_id = p.id
  GROUP BY p.id
  ORDER BY p.deadline NULLS LAST;
$$;
GRANT EXECUTE ON FUNCTION public.get_pools() TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.join_pool(_pool_id uuid, _quintals numeric)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  IF _quintals IS NULL OR _quintals <= 0 OR _quintals > 100000 THEN RAISE EXCEPTION 'Invalid quantity'; END IF;
  INSERT INTO public.pool_members (pool_id, user_id, quintals)
  VALUES (_pool_id, auth.uid(), _quintals)
  ON CONFLICT (pool_id, user_id) DO UPDATE SET quintals = EXCLUDED.quintals;
END; $$;
REVOKE EXECUTE ON FUNCTION public.join_pool(uuid, numeric) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.join_pool(uuid, numeric) TO authenticated;

-- ---------- forum_posts + post_likes ----------
CREATE TABLE public.forum_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  author_name text NOT NULL DEFAULT 'Farmer',
  author_badge text DEFAULT 'Farmer',
  crop_tag text DEFAULT 'General',
  title text NOT NULL CHECK (char_length(title) BETWEEN 3 AND 200),
  body text NOT NULL CHECK (char_length(body) BETWEEN 3 AND 4000),
  likes integer NOT NULL DEFAULT 0,
  replies integer NOT NULL DEFAULT 0,
  has_voice_note boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.forum_posts TO anon;
GRANT SELECT, DELETE ON public.forum_posts TO authenticated;
GRANT INSERT (user_id, author_name, author_badge, crop_tag, title, body) ON public.forum_posts TO authenticated;
GRANT ALL ON public.forum_posts TO service_role;
ALTER TABLE public.forum_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads posts" ON public.forum_posts FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Users create own posts" ON public.forum_posts FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owners or admins delete posts" ON public.forum_posts FOR DELETE TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.post_likes (
  post_id uuid NOT NULL REFERENCES public.forum_posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (post_id, user_id)
);
GRANT SELECT ON public.post_likes TO authenticated;
GRANT ALL ON public.post_likes TO service_role;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own likes" ON public.post_likes FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.toggle_post_like(_post_id uuid)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n integer;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  IF EXISTS (SELECT 1 FROM public.post_likes WHERE post_id = _post_id AND user_id = auth.uid()) THEN
    DELETE FROM public.post_likes WHERE post_id = _post_id AND user_id = auth.uid();
    UPDATE public.forum_posts SET likes = GREATEST(0, likes - 1) WHERE id = _post_id RETURNING likes INTO n;
  ELSE
    INSERT INTO public.post_likes (post_id, user_id) VALUES (_post_id, auth.uid());
    UPDATE public.forum_posts SET likes = likes + 1 WHERE id = _post_id RETURNING likes INTO n;
  END IF;
  RETURN n;
END; $$;
REVOKE EXECUTE ON FUNCTION public.toggle_post_like(uuid) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.toggle_post_like(uuid) TO authenticated;

-- ---------- damage_reports ----------
CREATE TABLE public.damage_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  claim_ref text NOT NULL DEFAULT ('PMFBY-' || to_char(now(), 'YYYY') || '-' || upper(substr(md5(random()::text), 1, 6))),
  crop_label text NOT NULL,
  affected_acres numeric(8,2) NOT NULL CHECK (affected_acres > 0),
  cause text NOT NULL,
  description text,
  photo_url text,
  estimated_loss numeric(14,2) DEFAULT 0,
  status text NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted','under_review','approved','rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_damage_user ON public.damage_reports(user_id, created_at DESC);
GRANT SELECT, INSERT ON public.damage_reports TO authenticated;
GRANT UPDATE (status) ON public.damage_reports TO authenticated;
GRANT ALL ON public.damage_reports TO service_role;
ALTER TABLE public.damage_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own or admin reports select" ON public.damage_reports FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Own reports insert" ON public.damage_reports FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins review reports" ON public.damage_reports FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- ---------- disease_scans ----------
CREATE TABLE public.disease_scans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  crop text,
  disease_name text NOT NULL,
  confidence integer CHECK (confidence BETWEEN 0 AND 100),
  severity text,
  is_healthy boolean NOT NULL DEFAULT false,
  symptoms text,
  cause text,
  treatment text,
  organic_option text,
  prevention text,
  storage_path text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_scans_user ON public.disease_scans(user_id, created_at DESC);
GRANT SELECT, INSERT, DELETE ON public.disease_scans TO authenticated;
GRANT ALL ON public.disease_scans TO service_role;
ALTER TABLE public.disease_scans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own scans select" ON public.disease_scans FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Own scans insert" ON public.disease_scans FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own scans delete" ON public.disease_scans FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- =========================================================
-- Gamification: points awarded by the database, never by the browser
-- =========================================================
CREATE OR REPLACE FUNCTION public.award_points()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE pts integer := 0; uid uuid;
BEGIN
  IF current_setting('cropshield.seeding', true) = 'on' THEN RETURN NEW; END IF;
  IF TG_TABLE_NAME = 'crops' THEN pts := 30; uid := NEW.user_id;
  ELSIF TG_TABLE_NAME = 'ledger_entries' THEN pts := 20; uid := NEW.user_id;
  ELSIF TG_TABLE_NAME = 'farm_photos' THEN pts := 35; uid := NEW.user_id;
  ELSIF TG_TABLE_NAME = 'damage_reports' THEN pts := 40; uid := NEW.user_id;
  ELSIF TG_TABLE_NAME = 'disease_scans' THEN pts := 25; uid := NEW.user_id;
  ELSIF TG_TABLE_NAME = 'forum_posts' THEN pts := 15; uid := NEW.user_id;
  ELSIF TG_TABLE_NAME = 'pool_members' AND TG_OP = 'INSERT' THEN pts := 100; uid := NEW.user_id;
  ELSIF TG_TABLE_NAME = 'action_items' AND TG_OP = 'UPDATE' THEN
    IF NEW.is_completed AND NOT OLD.is_completed THEN pts := 50; NEW.completed_at := now();
    ELSIF OLD.is_completed AND NOT NEW.is_completed THEN pts := -50; NEW.completed_at := NULL;
    END IF;
    uid := NEW.user_id;
  END IF;
  IF pts <> 0 AND uid IS NOT NULL THEN
    UPDATE public.profiles SET points = GREATEST(0, points + pts) WHERE id = uid;
  END IF;
  RETURN NEW;
END; $$;

CREATE TRIGGER trg_points_crops AFTER INSERT ON public.crops FOR EACH ROW EXECUTE FUNCTION public.award_points();
CREATE TRIGGER trg_points_ledger AFTER INSERT ON public.ledger_entries FOR EACH ROW EXECUTE FUNCTION public.award_points();
CREATE TRIGGER trg_points_photos AFTER INSERT ON public.farm_photos FOR EACH ROW EXECUTE FUNCTION public.award_points();
CREATE TRIGGER trg_points_damage AFTER INSERT ON public.damage_reports FOR EACH ROW EXECUTE FUNCTION public.award_points();
CREATE TRIGGER trg_points_scans AFTER INSERT ON public.disease_scans FOR EACH ROW EXECUTE FUNCTION public.award_points();
CREATE TRIGGER trg_points_posts AFTER INSERT ON public.forum_posts FOR EACH ROW EXECUTE FUNCTION public.award_points();
CREATE TRIGGER trg_points_pools AFTER INSERT ON public.pool_members FOR EACH ROW EXECUTE FUNCTION public.award_points();
CREATE TRIGGER trg_points_actions BEFORE UPDATE OF is_completed ON public.action_items FOR EACH ROW EXECUTE FUNCTION public.award_points();

-- =========================================================
-- New user onboarding: profile, role, starter farm
-- =========================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE is_first boolean;
BEGIN
  PERFORM set_config('cropshield.seeding', 'on', true);

  INSERT INTO public.profiles (id, full_name, email, avatar_url, kcc_account, points)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), NULLIF(NEW.raw_user_meta_data->>'name', ''), split_part(COALESCE(NEW.email, 'kisan'), '@', 1)),
    NEW.email,
    NEW.raw_user_meta_data->>'avatar_url',
    'KCC-' || upper(substr(md5(NEW.id::text), 1, 4)) || '-' || lpad((floor(random() * 999999))::text, 6, '0'),
    250
  );

  SELECT NOT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin') INTO is_first;
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'farmer');
  IF is_first THEN INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin'); END IF;

  -- Starter farm so the cockpit is useful on first sign-in
  INSERT INTO public.crops (user_id, name, variety, acres, growth_stage, stage_progress, expected_yield_q, available_q, expected_harvest_date, expected_price, quality_grade, farming_method, location, lat, lng, health_status, damage_percent, last_sprayed_date) VALUES
    (NEW.id, 'Wheat (गेहूं)', 'Sharbati / HD-3086', 8.5, 'Harvest-Ready (कटाई हेतु तैयार)', 92, 420, 420, current_date + 10, 2320, 'Grade A', 'Natural / Integrated', 'Karnal, Haryana', 29.6857, 76.9905, 'Good (स्वस्थ)', 0, current_date - 20),
    (NEW.id, 'Paddy / Rice (धान)', 'Pusa Basmati 1121', 12.0, 'Grain Filling (दाना भराव)', 78, 580, 580, current_date + 25, 3850, 'Grade A (Export)', 'Direct Seeded Rice (DSR)', 'Karnal, Haryana', 29.6910, 76.9850, 'High Moisture Risk', 12, current_date - 30),
    (NEW.id, 'Mustard (सरसों)', 'Pusa Bold', 4.0, 'Vegetative (वानस्पतिक)', 35, 75, 75, current_date + 90, 5400, 'Grade A', 'Conventional', 'Karnal, Haryana', 29.6700, 76.9950, 'Healthy', 0, current_date - 40);

  INSERT INTO public.action_items (user_id, title, urgency, type, estimated_cost, is_completed, tag) VALUES
    (NEW.id, 'Open field drainage furrows to discharge 55mm runoff (खेत की मेड़ से जल निकासी नालियां खोलें)', 'Immediate (Next 6h)', 'Drainage', 800, false, 'Critical'),
    (NEW.id, 'Hold scheduled fungicide spray — wind speed exceeds safe threshold (छिड़काव तुरंत रोकें)', 'Immediate', 'Spray Hold', 0, false, 'Dawai Alert'),
    (NEW.id, 'Advance combine harvesting for 8.5 acre wheat field before rainstorm (गेहूं की त्वरित कटाई कराएं)', 'Next 18 Hours', 'Advance Harvest', 9500, false, 'Loss Prevention'),
    (NEW.id, 'Cover stored grains on threshing floor with waterproof tarpaulins (अनाज को तिरपाल से ढकें)', 'Next 12 Hours', 'Storage Protection', 1200, true, 'Storage');

  INSERT INTO public.ledger_entries (user_id, entry_date, type, category, amount, description) VALUES
    (NEW.id, current_date - 140, 'expense', 'Certified Seeds (बीज)', 14500, 'HD-3086 Foundation Seed 12 bags from KVK'),
    (NEW.id, current_date - 125, 'expense', 'Fertilizer (DAP/Urea/Zinc)', 26800, 'IFFCO DAP 6 bags, Urea 10 bags, Zinc Sulphate'),
    (NEW.id, current_date - 120, 'expense', 'Diesel & Tractor Tillage (जुताई)', 18400, 'Rotavator + Laser Levelling for 8.5 acres'),
    (NEW.id, current_date - 100, 'expense', 'Irrigation & Electricity (सिंचाई)', 8200, 'Tube-well electric charges and diesel pump run'),
    (NEW.id, current_date - 85, 'expense', 'Labour Charges (निराई-गुड़ाई)', 19500, 'Weeding labour 10 workers for 3 days'),
    (NEW.id, current_date - 60, 'income', 'Intercrop Sale (अल्पकालिक फसल)', 48000, 'Moong pulse intercrop harvested and sold at local mandi');

  INSERT INTO public.farm_photos (user_id, title, parcel, category, image_url, notes, diagnostic_result, created_at) VALUES
    (NEW.id, 'Wheat Crown Root Initiation Inspection', 'Parcel A (Taraori 5.5 Ac)', 'Canopy Health', 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=800&auto=format&fit=crop&q=80', 'Even germination observed; tillering vigorous with zero broadleaf weed infestation post-irrigation.', 'Optimal Vegetative Stage (98% Healthy)', now() - interval '3 hours'),
    (NEW.id, 'Drainage Furrow Pre-Storm Excavation', 'Parcel B (Nilokheri 3.0 Ac)', 'Soil & Water', 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&auto=format&fit=crop&q=80', 'Peripheral channels deepened to 45cm to handle the expected downpour.', 'Runoff Protection Ready', now() - interval '1 day'),
    (NEW.id, 'Basmati Post-Harvest Stubble Field', 'Parcel C (Indri 2.0 Ac)', 'Soil Health', 'https://images.unsplash.com/photo-1592417817098-8f3d69106093?w=800&auto=format&fit=crop&q=80', 'Stubble retained for mulching (Happy Seeder). Zero burning protocol followed.', 'Carbon Credit Qualified', now() - interval '20 days');

  PERFORM set_config('cropshield.seeding', 'off', true);
  RETURN NEW;
END; $$;

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =========================================================
-- Admin analytics (admins only)
-- =========================================================
CREATE OR REPLACE FUNCTION public.admin_platform_stats()
RETURNS json LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Admins only'; END IF;
  RETURN json_build_object(
    'farmers', (SELECT count(*) FROM public.profiles),
    'acres', (SELECT COALESCE(sum(acres), 0) FROM public.crops),
    'crops', (SELECT count(*) FROM public.crops),
    'demands', (SELECT count(*) FROM public.buyer_demands),
    'pending_demands', (SELECT count(*) FROM public.buyer_demands WHERE NOT is_verified),
    'offers', (SELECT count(*) FROM public.deal_offers),
    'offer_value', (SELECT COALESCE(sum(offered_quantity * offered_price), 0) FROM public.deal_offers),
    'damage_reports', (SELECT count(*) FROM public.damage_reports),
    'open_damage_reports', (SELECT count(*) FROM public.damage_reports WHERE status IN ('submitted','under_review')),
    'disease_scans', (SELECT count(*) FROM public.disease_scans),
    'posts', (SELECT count(*) FROM public.forum_posts),
    'pool_members', (SELECT count(*) FROM public.pool_members)
  );
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_platform_stats() FROM anon, public;
GRANT EXECUTE ON FUNCTION public.admin_platform_stats() TO authenticated;

-- =========================================================
-- Shared marketplace + community seed data
-- =========================================================
INSERT INTO public.buyer_demands (buyer_name, buyer_type, is_verified, verification_badge, crop_name, variety, quality_grade, required_q, fulfilled_q, price_min, price_max, required_by, delivery_location, max_radius_km, organic_preferred, payment_terms, contact_person, notes) VALUES
 ('ITC Agri-Business Division', 'Food FMCG Enterprise', true, 'Verified Enterprise (GST & FSSAI Audited)', 'Wheat (गेहूं)', 'Sharbati / HD-3086', 'Grade A', 500, 120, 2300, 2420, current_date + 14, 'ITC Procurement Hub, GT Road, Karnal (42 km away)', 80, false, '100% Direct Bank Transfer within 48h of weighment', 'Vikram Joshi (Head of Procurement)', 'Grain moisture must be below 12.5%. High luster preferred.'),
 ('Adani Wilmar Limited', 'Agri Processing & Oils', true, 'Verified Corporate Buyer', 'Mustard (सरसों)', 'Pusa Bold / 42% Oil', 'Grade A', 300, 60, 5500, 5750, current_date + 100, 'Adani Logistics Depot, Panipat (55 km away)', 120, false, 'T+1 Escrow payment via e-NAM / Bank', 'Sanjay Sharma', 'Premium incentive of ₹50/quintal if oil content exceeds 41.5%.'),
 ('BigBasket Organic Sourcing', 'Retail & E-commerce', true, 'Verified Organic Buyer', 'Paddy / Rice (धान)', 'Pusa Basmati 1121', 'Grade A (Export)', 800, 250, 3900, 4150, current_date + 30, 'Kundli Cold Storage, Sonipat (72 km away)', 100, true, '50% advance, 50% on quality check', 'Neha Kapoor', 'Residue-tested lots preferred. Moisture below 14%.'),
 ('Patanjali Foods Limited', 'Ayurvedic FMCG', true, 'Verified Enterprise', 'Wheat (गेहूं)', 'Lok-1 / HD-2967', 'Grade A/B', 1000, 330, 2280, 2380, current_date + 21, 'Patanjali Mega Food Park, Haridwar (160 km away)', 200, false, 'Payment within 72h via RTGS', 'Ramesh Tiwari', 'Group-pooled lots welcome. Free gunny bags provided.'),
 ('Haldiram Snacks Pvt Ltd', 'Snacks & Confectionery', true, 'Verified Corporate Buyer', 'Chana / Gram (चना)', 'Kabuli JG-11', 'Grade A', 250, 40, 5800, 6100, current_date + 60, 'Haldiram Plant, Kundli, Sonipat (70 km away)', 150, false, 'Escrow release on delivery', 'Anil Gupta', 'Uniform grain size 8mm+ preferred.');

INSERT INTO public.group_pools (crop, buyer_name, target_q, base_q, base_farmers, offered_rate, deadline) VALUES
 ('Wheat (गेहूं)', 'Patanjali Foods Limited', 1000, 250, 5, 2340, current_date + 7),
 ('Mustard (सरसों)', 'Adani Wilmar Limited', 600, 180, 4, 5620, current_date + 40),
 ('Paddy / Rice (धान)', 'BigBasket Organic Sourcing', 1500, 640, 9, 4020, current_date + 18);

INSERT INTO public.forum_posts (author_name, author_badge, crop_tag, title, body, likes, replies, has_voice_note, created_at) VALUES
 ('Kuldeep Singh (करनाल, हरियाणा)', 'Master Farmer 🌾', 'Wheat (गेहूं)', 'Rain forecast in next 48h - Should I harvest now with 14% moisture or wait?', 'Weather report shows 50mm heavy rain with 35km/h wind approaching. My HD-3086 wheat is almost 90% ready. If wind causes lodging, I will lose 30%. Can I harvest now and dry it on tarpaulin sheets?', 42, 16, true, now() - interval '2 hours'),
 ('Devendra Patel (उज्जैन, मध्य प्रदेश)', 'Progressive Farmer ⭐', 'Direct Seeded Rice (DSR)', 'Saved ₹4,500/acre in diesel and 35% water using DSR method this season!', 'Brothers, do not transplant paddy manually in flooded fields. DSR along with pre-emergence pendimethalin weed management gave me the exact same 26 quintals/acre yield with half the cost.', 78, 29, false, now() - interval '1 day'),
 ('Sunita Devi (सीकर, राजस्थान)', 'FPO Leader 👩‍🌾', 'Mustard (सरसों)', 'Our 40-woman FPO pooled 600 quintals mustard and got ₹180/q above mandi', 'Through group selling we skipped the commission agent. Payment came in 48 hours to every member account. Happy to guide any FPO that wants to start.', 121, 44, true, now() - interval '3 days');
