-- CropShield 360: Sentinel, Threat Radar, ProofBook, Input Guardian, WaterWise, Harvest Learning
-- Generic per-user records (one table, kind-scoped, JSON payload)
CREATE TABLE public.farm_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  kind text NOT NULL CHECK (kind IN ('sentinel','proof','input','irrigation','harvest')),
  crop text CHECK (char_length(crop) <= 60),
  title text CHECK (char_length(title) <= 200),
  record_date date NOT NULL DEFAULT current_date,
  amount numeric(12,2) NOT NULL DEFAULT 0,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_farm_records_user_kind ON public.farm_records(user_id, kind, record_date DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.farm_records TO authenticated;
GRANT ALL ON public.farm_records TO service_role;
ALTER TABLE public.farm_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own records select" ON public.farm_records FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Own records insert" ON public.farm_records FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own records update" ON public.farm_records FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own records delete" ON public.farm_records FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Neighbourhood threat reports: exact location is private; only aggregated clusters are public
CREATE TABLE public.threat_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  crop text NOT NULL CHECK (char_length(crop) <= 40),
  threat text NOT NULL CHECK (char_length(threat) <= 80),
  symptoms text CHECK (char_length(symptoms) <= 500),
  severity text NOT NULL DEFAULT 'medium' CHECK (severity IN ('low','medium','high')),
  lat numeric(8,5) NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lng numeric(8,5) NOT NULL CHECK (lng BETWEEN -180 AND 180),
  consent boolean NOT NULL CHECK (consent = true),
  status text NOT NULL DEFAULT 'unverified' CHECK (status IN ('unverified','verified','rejected')),
  observed_on date NOT NULL DEFAULT current_date,
  created_at timestamptz NOT NULL DEFAULT now()
);
-- one report per user / crop / threat / day (anti-duplicate)
CREATE UNIQUE INDEX uq_threat_daily ON public.threat_reports(user_id, crop, threat, observed_on);
GRANT SELECT, INSERT, DELETE ON public.threat_reports TO authenticated;
GRANT UPDATE (status) ON public.threat_reports TO authenticated;
GRANT ALL ON public.threat_reports TO service_role;
ALTER TABLE public.threat_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own threat select" ON public.threat_reports FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Own threat insert" ON public.threat_reports FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own threat delete" ON public.threat_reports FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admin verifies threats" ON public.threat_reports FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Aggregated clusters (~11 km grid, last 14 days, min 3 distinct farmers). No individual farm locations exposed.
CREATE OR REPLACE FUNCTION public.threat_clusters(_min_reports int DEFAULT 3)
RETURNS TABLE (grid_lat numeric, grid_lng numeric, crop text, threat text, reports bigint, verified bigint, last_seen date)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT round(lat, 1), round(lng, 1), crop, threat,
         count(DISTINCT user_id), count(*) FILTER (WHERE status = 'verified'), max(observed_on)
  FROM public.threat_reports
  WHERE status <> 'rejected' AND observed_on >= current_date - 14
  GROUP BY 1, 2, 3, 4
  HAVING count(DISTINCT user_id) >= GREATEST(_min_reports, 3)
  ORDER BY 5 DESC
  LIMIT 200;
$$;
REVOKE ALL ON FUNCTION public.threat_clusters(int) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.threat_clusters(int) TO authenticated;

NOTIFY pgrst, 'reload schema';
