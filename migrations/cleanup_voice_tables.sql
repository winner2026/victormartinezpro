-- SQL para limpiar de NeonDB todas las tablas heredadas de ejercicios de voz, gym, starter, paddle y waitlist
DROP TABLE IF EXISTS "starter_exercise_completions" CASCADE;
DROP TABLE IF EXISTS "starter_gym_progressions" CASCADE;
DROP TABLE IF EXISTS "starter_goals" CASCADE;
DROP TABLE IF EXISTS "starter_profiles" CASCADE;
DROP TABLE IF EXISTS "analysis_reservations" CASCADE;
DROP TABLE IF EXISTS "legacy_starter_grants" CASCADE;
DROP TABLE IF EXISTS "paddle_checkout_intents" CASCADE;
DROP TABLE IF EXISTS "paddle_subscriptions" CASCADE;
DROP TABLE IF EXISTS "paddle_customers" CASCADE;
DROP TABLE IF EXISTS "paddle_webhook_events" CASCADE;
DROP TABLE IF EXISTS "waitlist_signups" CASCADE;
DROP TABLE IF EXISTS "waitlist_visits" CASCADE;
DROP TABLE IF EXISTS "onboarding_profiles" CASCADE;
DROP TABLE IF EXISTS "visitor_coaching_states" CASCADE;
DROP TABLE IF EXISTS "coaching_records" CASCADE;
DROP TABLE IF EXISTS "voice_sessions" CASCADE;
DROP TABLE IF EXISTS "usage" CASCADE;
DROP TABLE IF EXISTS "device_integrity" CASCADE;
DROP TABLE IF EXISTS "Resource" CASCADE;

-- Limpieza de columnas heredadas en users (si existen)
ALTER TABLE IF EXISTS "users"
  DROP COLUMN IF EXISTS "image",
  DROP COLUMN IF EXISTS "password_hash",
  DROP COLUMN IF EXISTS "role",
  DROP COLUMN IF EXISTS "goal",
  DROP COLUMN IF EXISTS "credits",
  DROP COLUMN IF EXISTS "plan",
  DROP COLUMN IF EXISTS "magicToken",
  DROP COLUMN IF EXISTS "lemon_squeezy_customer_id",
  DROP COLUMN IF EXISTS "lemon_squeezy_subscription_id",
  DROP COLUMN IF EXISTS "subscription_status",
  DROP COLUMN IF EXISTS "subscription_renews_at";
