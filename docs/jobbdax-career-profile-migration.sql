-- Draft. Apply before enabling the private profile; never move this column into a public view.
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS career_preferences jsonb;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_career_preferences_shape CHECK (
  career_preferences IS NULL OR (jsonb_typeof(career_preferences)='object' AND octet_length(career_preferences::text)<=20000)
);
-- profiles already enforces own-row RLS, no anon SELECT, and cascades after auth.users deletion.
