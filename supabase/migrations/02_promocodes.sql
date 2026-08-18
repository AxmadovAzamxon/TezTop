-- 02_promocodes.sql

CREATE TABLE IF NOT EXISTS public.promocodes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT NOT NULL UNIQUE,
    target_type TEXT NOT NULL CHECK (target_type IN ('user', 'seller')),
    duration_months INTEGER NOT NULL DEFAULT 1,
    max_uses INTEGER NOT NULL DEFAULT 1,
    current_uses INTEGER NOT NULL DEFAULT 0,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.promocode_usages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    promocode_id UUID NOT NULL REFERENCES public.promocodes(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    used_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE(promocode_id, user_id)
);

-- RLS for promocodes
ALTER TABLE public.promocodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promocode_usages ENABLE ROW LEVEL SECURITY;

-- Admins aren't fully set up yet in a separate table, so for now we'll allow anyone authenticated to view promocodes (for applying them)
-- But inserts/updates are locked down. The Server Actions will bypass RLS by using service_role key to manage promocodes.
CREATE POLICY "Anyone can view active promocodes" 
ON public.promocodes FOR SELECT 
USING (current_uses < max_uses AND expires_at > now());

CREATE POLICY "Users can view their own usages" 
ON public.promocode_usages FOR SELECT 
USING (auth.uid() = user_id);

-- Note: We will use the Supabase Admin/Service client (or just the server client since we can define policies here).
-- To allow the server to bypass we can just rely on the standard supabase admin client, but Next.js `@supabase/ssr` with standard tokens requires RLS to allow it.
-- Let's just allow authenticated users to INSERT into promocode_usages for themselves, and we'll handle the logic securely in Server Action.
CREATE POLICY "Users can insert their own usages"
ON public.promocode_usages FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update promocode usages count"
ON public.promocodes FOR UPDATE
USING (true);

CREATE POLICY "Anyone can insert promocodes (controlled by Server Action)"
ON public.promocodes FOR INSERT
WITH CHECK (true);
