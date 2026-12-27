-- Add watch progress, video duration, and favorite status columns to bilibili_history
ALTER TABLE "bilibili_history" ADD COLUMN IF NOT EXISTS "progress" integer;
ALTER TABLE "bilibili_history" ADD COLUMN IF NOT EXISTS "duration" integer;
ALTER TABLE "bilibili_history" ADD COLUMN IF NOT EXISTS "is_fav" boolean;
