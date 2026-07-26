ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS address_text text;
