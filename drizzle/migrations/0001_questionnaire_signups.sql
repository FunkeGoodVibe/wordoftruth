CREATE TABLE public.questionnaire_signups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  email text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 255),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.questionnaire_signups TO anon, authenticated;
GRANT ALL ON public.questionnaire_signups TO service_role;
ALTER TABLE public.questionnaire_signups ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can sign up for the questionnaire" ON public.questionnaire_signups FOR INSERT TO anon, authenticated WITH CHECK (true);