-- ============================================================
-- Migrasi Fase 5: idempotency untuk deposit_payments webhook
-- Idempotent
-- ============================================================

-- Add unique constraint on gateway_ref for idempotent webhook
ALTER TABLE deposit_payments ADD CONSTRAINT deposit_payments_gateway_ref_unique UNIQUE (gateway_ref);

-- Also add constraint on payments table if not exists (already has UNIQUE on gateway_ref per schema.sql line 96)