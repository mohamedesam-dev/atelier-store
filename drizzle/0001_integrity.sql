CREATE TABLE "newsletter_request" (
	"email" text PRIMARY KEY NOT NULL,
	"requested_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
DROP INDEX "product_slug_idx";--> statement-breakpoint
CREATE INDEX "account_user_idx" ON "account" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "order_user_idx" ON "order" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "item_order_idx" ON "order_item" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "item_product_idx" ON "order_item" USING btree ("product_id");--> statement-breakpoint
CREATE INDEX "session_user_idx" ON "session" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "verification_identifier_idx" ON "verification" USING btree ("identifier");--> statement-breakpoint
ALTER TABLE "order" ADD CONSTRAINT "order_total_valid" CHECK ("order"."total_cents" >= 0);--> statement-breakpoint
ALTER TABLE "order" ADD CONSTRAINT "order_status_valid" CHECK ("order"."status" in ('pending', 'paid', 'shipped', 'cancelled'));--> statement-breakpoint
ALTER TABLE "order_item" ADD CONSTRAINT "item_price_valid" CHECK ("order_item"."unit_price_cents" >= 0);--> statement-breakpoint
ALTER TABLE "order_item" ADD CONSTRAINT "item_quantity_valid" CHECK ("order_item"."quantity" > 0);--> statement-breakpoint
ALTER TABLE "product" ADD CONSTRAINT "product_price_valid" CHECK ("product"."price_cents" >= 0);--> statement-breakpoint
ALTER TABLE "product" ADD CONSTRAINT "product_stock_valid" CHECK ("product"."stock" >= 0);