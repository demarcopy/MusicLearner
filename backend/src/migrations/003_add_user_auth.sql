-- Migración 003: soporte multi-usuario (Supabase Auth + RLS por usuario)
-- Ejecutar en el SQL Editor de Supabase (idempotente)

BEGIN;

-- 1. Agregar columna user_id referenciando auth.users(id) ON DELETE CASCADE
ALTER TABLE songs
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE routines
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE theory_progress
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- 2. Cuarentena segura de datos legados sin user_id (evita pérdida y exposición)
CREATE TABLE IF NOT EXISTS legacy_songs_backup (LIKE songs INCLUDING DEFAULTS);
CREATE TABLE IF NOT EXISTS legacy_routines_backup (LIKE routines INCLUDING DEFAULTS);
CREATE TABLE IF NOT EXISTS legacy_theory_progress_backup (LIKE theory_progress INCLUDING DEFAULTS);

ALTER TABLE legacy_songs_backup ENABLE ROW LEVEL SECURITY;
ALTER TABLE legacy_routines_backup ENABLE ROW LEVEL SECURITY;
ALTER TABLE legacy_theory_progress_backup ENABLE ROW LEVEL SECURITY;
-- Sin políticas RLS en legacy_*_backup: inaccesibles vía anon/authenticated

INSERT INTO legacy_songs_backup
SELECT * FROM songs WHERE user_id IS NULL;

INSERT INTO legacy_routines_backup
SELECT * FROM routines WHERE user_id IS NULL;

INSERT INTO legacy_theory_progress_backup
SELECT * FROM theory_progress WHERE user_id IS NULL;

DELETE FROM songs WHERE user_id IS NULL;
DELETE FROM routines WHERE user_id IS NULL;
DELETE FROM theory_progress WHERE user_id IS NULL;

-- 3. Endurecer NOT NULL y migrar PK de theory_progress a (user_id, lesson_id)
ALTER TABLE songs ALTER COLUMN user_id SET NOT NULL;
ALTER TABLE routines ALTER COLUMN user_id SET NOT NULL;
ALTER TABLE theory_progress ALTER COLUMN user_id SET NOT NULL;

DO $$
DECLARE
  pk_name TEXT;
  pk_cols TEXT[];
BEGIN
  SELECT c.conname,
         ARRAY(
           SELECT a.attname
           FROM unnest(c.conkey) WITH ORDINALITY AS k(attnum, ord)
           JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = k.attnum
           ORDER BY k.ord
         )
  INTO pk_name, pk_cols
  FROM pg_constraint c
  WHERE c.conrelid = 'public.theory_progress'::regclass
    AND c.contype = 'p';

  IF pk_cols IS DISTINCT FROM ARRAY['user_id', 'lesson_id'] THEN
    IF pk_name IS NOT NULL THEN
      EXECUTE format('ALTER TABLE public.theory_progress DROP CONSTRAINT %I', pk_name);
    END IF;
    ALTER TABLE public.theory_progress
      ADD CONSTRAINT theory_progress_pkey PRIMARY KEY (user_id, lesson_id);
  END IF;
END $$;

-- 4. Índices compuestos por user_id
CREATE INDEX IF NOT EXISTS idx_songs_user_created
  ON songs (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_routines_user_created
  ON routines (user_id, created_at DESC);

-- 5. Políticas RLS explícitas por (SELECT auth.uid()) = user_id
ALTER TABLE songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE routines ENABLE ROW LEVEL SECURITY;
ALTER TABLE theory_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "songs_select_own" ON songs;
DROP POLICY IF EXISTS "songs_insert_own" ON songs;
DROP POLICY IF EXISTS "songs_update_own" ON songs;
DROP POLICY IF EXISTS "songs_delete_own" ON songs;

CREATE POLICY "songs_select_own" ON songs
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "songs_insert_own" ON songs
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "songs_update_own" ON songs
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "songs_delete_own" ON songs
  FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "routines_select_own" ON routines;
DROP POLICY IF EXISTS "routines_insert_own" ON routines;
DROP POLICY IF EXISTS "routines_update_own" ON routines;
DROP POLICY IF EXISTS "routines_delete_own" ON routines;

CREATE POLICY "routines_select_own" ON routines
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "routines_insert_own" ON routines
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "routines_update_own" ON routines
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "routines_delete_own" ON routines
  FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "theory_progress_select_own" ON theory_progress;
DROP POLICY IF EXISTS "theory_progress_insert_own" ON theory_progress;
DROP POLICY IF EXISTS "theory_progress_update_own" ON theory_progress;
DROP POLICY IF EXISTS "theory_progress_delete_own" ON theory_progress;

CREATE POLICY "theory_progress_select_own" ON theory_progress
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "theory_progress_insert_own" ON theory_progress
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "theory_progress_update_own" ON theory_progress
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "theory_progress_delete_own" ON theory_progress
  FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id);

COMMIT;
