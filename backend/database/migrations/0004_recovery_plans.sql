CREATE TABLE public.recovery_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  crop text NOT NULL CHECK (char_length(crop) <= 40),
  cause text NOT NULL CHECK (char_length(cause) <= 40),
  stage text CHECK (char_length(stage) <= 80),
  acres numeric(8,2) NOT NULL CHECK (acres > 0 AND acres <= 1000),
  damage_pct integer NOT NULL CHECK (damage_pct BETWEEN 0 AND 100),
  verdict text NOT NULL CHECK (verdict IN ('recover','recover-careful','let-go')),
  recommended_option text NOT NULL CHECK (char_length(recommended_option) <= 40),
  recovery_cost integer NOT NULL DEFAULT 0,
  net_gain integer NOT NULL DEFAULT 0,
  recovery_days integer NOT NULL DEFAULT 0 CHECK (recovery_days BETWEEN 0 AND 120),
  inputs jsonb NOT NULL DEFAULT '{}'::jsonb,
  steps jsonb NOT NULL DEFAULT '[]'::jsonb,
  done_steps integer[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','completed','abandoned')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_recovery_user ON public.recovery_plans(user_id, created_at DESC);
GRANT SELECT, INSERT, DELETE ON public.recovery_plans TO authenticated;
GRANT UPDATE (done_steps, status) ON public.recovery_plans TO authenticated;
GRANT ALL ON public.recovery_plans TO service_role;
ALTER TABLE public.recovery_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own recovery plans select" ON public.recovery_plans FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Own recovery plans insert" ON public.recovery_plans FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own recovery plans update" ON public.recovery_plans FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own recovery plans delete" ON public.recovery_plans FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE TRIGGER trg_recovery_updated BEFORE UPDATE ON public.recovery_plans FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();