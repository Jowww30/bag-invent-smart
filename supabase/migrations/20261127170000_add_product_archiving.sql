ALTER TABLE public.products ADD COLUMN IF NOT EXISTS archived_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS archive_reason TEXT;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS restore_comment TEXT;
