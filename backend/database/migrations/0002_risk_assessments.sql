
CREATE TABLE public.risk_assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  crop text NOT NULL,
  stage text,
  acres numeric(8,2),
  risk_score integer NOT NULL CHECK (risk_score BETWEEN 0 AND 100),
  risk_level text NOT NULL,
  hazard_scores jsonb NOT NULL DEFAULT '{}'::jsonb,
  weather_source text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_assess_user ON public.risk_assessments(user_id, created_at DESC);
GRANT SELECT, INSERT, DELETE ON public.risk_assessments TO authenticated;
GRANT ALL ON public.risk_assessments TO service_role;
ALTER TABLE public.risk_assessments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own assessments select" ON public.risk_assessments FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Own assessments insert" ON public.risk_assessments FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own assessments delete" ON public.risk_assessments FOR DELETE TO authenticated USING (auth.uid() = user_id);
