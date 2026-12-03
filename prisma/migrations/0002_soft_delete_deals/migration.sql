ALTER TYPE "DealEventType" ADD VALUE IF NOT EXISTS 'deleted';

ALTER TABLE "deals"
ADD COLUMN IF NOT EXISTS "deleted_at" TIMESTAMP(3);

ALTER TABLE "companies"
ADD COLUMN IF NOT EXISTS "owner_id" TEXT;

CREATE INDEX IF NOT EXISTS "companies_owner_id_idx"
ON "companies"("owner_id");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'companies_owner_id_fkey'
  ) THEN
    ALTER TABLE "companies"
    ADD CONSTRAINT "companies_owner_id_fkey"
    FOREIGN KEY ("owner_id") REFERENCES "users"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;
