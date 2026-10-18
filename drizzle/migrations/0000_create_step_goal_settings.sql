CREATE TABLE public.step_goal_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL UNIQUE,
  daily_goal_steps integer NOT NULL DEFAULT 10000,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.step_goal_settings TO authenticated;
GRANT ALL ON public.step_goal_settings TO service_role;

ALTER TABLE public.step_goal_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Clients view own step goal"
  ON public.step_goal_settings FOR SELECT
  USING (auth.uid() = client_id);

CREATE POLICY "Insert step goal for self or assigned client"
  ON public.step_goal_settings FOR INSERT
  WITH CHECK (auth.uid() = client_id OR public.is_trainer_of_client(auth.uid(), client_id));

CREATE POLICY "Trainers view assigned client step goal"
  ON public.step_goal_settings FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.client_feature_settings cfs
    WHERE cfs.client_id = step_goal_settings.client_id
      AND cfs.trainer_id = auth.uid()
  ));

CREATE POLICY "Update step goal for self or assigned client"
  ON public.step_goal_settings FOR UPDATE
  USING (auth.uid() = client_id OR public.is_trainer_of_client(auth.uid(), client_id));

CREATE TRIGGER trg_step_goal_updated_at
  BEFORE UPDATE ON public.step_goal_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();