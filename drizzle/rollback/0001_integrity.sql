-- Manual rollback. Keep subscription requests intact for recovery.
BEGIN;
ALTER TABLE "newsletter_request" RENAME TO "newsletter_request_archive";
DROP INDEX "account_user_idx", "order_user_idx", "item_order_idx", "item_product_idx", "session_user_idx", "verification_identifier_idx";
CREATE INDEX "product_slug_idx" ON "product" ("slug");
ALTER TABLE "order" DROP CONSTRAINT "order_total_valid", DROP CONSTRAINT "order_status_valid";
ALTER TABLE "order_item" DROP CONSTRAINT "item_price_valid", DROP CONSTRAINT "item_quantity_valid";
ALTER TABLE "product" DROP CONSTRAINT "product_price_valid", DROP CONSTRAINT "product_stock_valid";
COMMIT;
