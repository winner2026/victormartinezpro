-- Migración 006: Tablas de reservas atómicas y experiencia STARTER
-- Ejecutar en NeonDB antes del despliegue a producción para no depender de creación en runtime.

CREATE TABLE IF NOT EXISTS analysis_reservations (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('RESERVED', 'COMPLETED', 'RELEASED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_analysis_reservations_user_status
  ON analysis_reservations (user_id, status);

CREATE TABLE IF NOT EXISTS starter_goals (
  user_id TEXT PRIMARY KEY,
  goal_key TEXT NOT NULL CHECK (goal_key IN ('RITMO', 'PAUSAS', 'CONSISTENCIA')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS starter_profiles (
  user_id TEXT PRIMARY KEY,
  answers JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
