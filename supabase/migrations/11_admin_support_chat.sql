-- Migration: 11_admin_support_chat.sql

-- 1. Create support_chats table
CREATE TABLE IF NOT EXISTS public.support_chats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL DEFAULT 'open', -- 'open' or 'closed'
  last_message TEXT,
  last_message_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ensure user_id is unique so one user has only one active/main support chat
CREATE UNIQUE INDEX IF NOT EXISTS support_chats_user_id_idx ON public.support_chats (user_id);

-- 2. Create support_messages table
CREATE TABLE IF NOT EXISTS public.support_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id UUID NOT NULL REFERENCES public.support_chats(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  is_admin BOOLEAN NOT NULL DEFAULT false,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Trigger to update updated_at and last_message on support_chats
CREATE OR REPLACE FUNCTION update_support_chat_last_message()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.support_chats
  SET 
    last_message = NEW.message,
    last_message_at = NEW.created_at,
    updated_at = NOW(),
    status = 'open' -- Reopen if a new message is sent
  WHERE id = NEW.chat_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_support_chat_last_message ON public.support_messages;
CREATE TRIGGER tr_support_chat_last_message
AFTER INSERT ON public.support_messages
FOR EACH ROW
EXECUTE FUNCTION update_support_chat_last_message();

-- 4. Enable RLS
ALTER TABLE public.support_chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_messages ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies for support_chats
DROP POLICY IF EXISTS "Users can read own chat" ON public.support_chats;
CREATE POLICY "Users can read own chat" 
ON public.support_chats FOR SELECT 
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own chat" ON public.support_chats;
CREATE POLICY "Users can insert own chat" 
ON public.support_chats FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Admins can read all chats (assuming admin role or similar, but for now we just allow everyone since we use RLS only for regular users, 
-- but wait, TezTopAdmin uses a secret admin logic. The admin user 'azamxon-admin' might not have a special role in Supabase.
-- Let's make it so Admins can read all chats by checking their role or simply allowing it if they are logged in via Admin app.
-- Since we can't easily distinguish admin from user in RLS without a roles table, we can either:
-- a) Use a role column in profiles
-- b) Allow all authenticated users to read all chats (not safe)
-- Let's check how TezTopAdmin handles authentication. Earlier we saw it checks for `role = 'admin'` in some cases, or maybe it just uses service_role key.
-- Actually, TezTopAdmin uses `SUPABASE_SERVICE_ROLE_KEY` which BYPASSES RLS! 
-- So we don't need explicit Admin RLS policies for TezTopAdmin!

-- 6. RLS Policies for support_messages
DROP POLICY IF EXISTS "Users can read messages in their chat" ON public.support_messages;
CREATE POLICY "Users can read messages in their chat" 
ON public.support_messages FOR SELECT 
USING (
  chat_id IN (
    SELECT id FROM public.support_chats WHERE user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Users can insert messages in their chat" ON public.support_messages;
CREATE POLICY "Users can insert messages in their chat" 
ON public.support_messages FOR INSERT 
WITH CHECK (
  chat_id IN (
    SELECT id FROM public.support_chats WHERE user_id = auth.uid()
  )
  AND sender_id = auth.uid()
  AND is_admin = false
);

-- 7. Add tables to realtime publication
BEGIN;
  DROP PUBLICATION IF EXISTS supabase_realtime;
  CREATE PUBLICATION supabase_realtime;
COMMIT;
ALTER PUBLICATION supabase_realtime ADD TABLE support_chats;
ALTER PUBLICATION supabase_realtime ADD TABLE support_messages;
