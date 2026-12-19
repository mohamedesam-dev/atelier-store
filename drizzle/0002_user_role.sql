ALTER TABLE "user" ADD COLUMN IF NOT EXISTS "role" text DEFAULT 'customer' NOT NULL;--> statement-breakpoint
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'user_role_valid'
  ) THEN
    ALTER TABLE "user" ADD CONSTRAINT "user_role_valid" CHECK ("role" IN ('customer', 'admin'));
  END IF;
END $$;
