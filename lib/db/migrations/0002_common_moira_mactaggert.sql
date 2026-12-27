ALTER TABLE "bilibili_history" ADD COLUMN IF NOT EXISTS "progress" integer;--> statement-breakpoint
ALTER TABLE "bilibili_history" ADD COLUMN IF NOT EXISTS "duration" integer;--> statement-breakpoint
ALTER TABLE "bilibili_history" ADD COLUMN IF NOT EXISTS "is_fav" boolean;
