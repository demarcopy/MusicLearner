-- Migración 002: tabla de progreso para la Academia de Teoría Musical
-- Ejecutar en el SQL Editor de Supabase

CREATE TABLE IF NOT EXISTS theory_progress (
  lesson_id TEXT PRIMARY KEY,
  completed BOOLEAN NOT NULL DEFAULT TRUE,
  best_score INTEGER NOT NULL DEFAULT 100 CHECK (best_score >= 0 AND best_score <= 100),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE theory_progress ENABLE ROW LEVEL SECURITY;
