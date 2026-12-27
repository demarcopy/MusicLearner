import { Router } from 'express'
import { body, validationResult } from 'express-validator'

export const syncRouter = Router()

const NOTES_MERGE_SEPARATOR = '\n\n--- Notas importadas del dispositivo ---\n'

const handleErrors = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() })
  }
  next()
}

function songKey(title, artist) {
  return `${String(title).trim().toLowerCase()}::${String(artist).trim().toLowerCase()}`
}

function sanitizeExercises(exercises) {
  return exercises.map(e => ({
    name: String(e.name).trim(),
    durationMinutes: Number(e.durationMinutes)
  }))
}

function exercisesSignature(exercises) {
  if (!Array.isArray(exercises)) return ''
  return JSON.stringify(
    exercises.map(e => ({
      name: String(e.name || '').trim().toLowerCase(),
      durationMinutes: Number(e.durationMinutes) || 0
    }))
  )
}

syncRouter.post('/import',
  body('songs').optional().isArray({ max: 50 }).withMessage('Máximo 50 canciones por importación'),
  body('songs.*.title').if(body('songs').exists()).trim().notEmpty().isLength({ max: 150 }),
  body('songs.*.artist').if(body('songs').exists()).trim().notEmpty().isLength({ max: 150 }),
  body('songs.*.content').optional().isString().isLength({ max: 20000 }),
  body('songs.*.songsterrId').optional({ values: 'null' }).isInt({ min: 1 }),

  body('routines').optional().isArray({ max: 20 }).withMessage('Máximo 20 rutinas por importación'),
  body('routines.*.name').if(body('routines').exists()).trim().notEmpty().isLength({ max: 150 }),
  body('routines.*.exercises').if(body('routines').exists()).isArray({ min: 1, max: 30 }),
  body('routines.*.exercises.*.name').if(body('routines').exists()).trim().notEmpty().isLength({ max: 150 }),
  body('routines.*.exercises.*.durationMinutes').if(body('routines').exists()).isInt({ min: 1, max: 180 }),

  body('progress').optional().isArray({ max: 100 }).withMessage('Máximo 100 registros de progreso por importación'),
  body('progress.*.lessonId').if(body('progress').exists()).matches(/^[a-z0-9_-]{1,60}$/i),
  body('progress.*.completed').if(body('progress').exists()).isBoolean(),
  body('progress.*.bestScore').optional().isInt({ min: 0, max: 100 }),
  handleErrors,
  async (req, res, next) => {
    try {
      const incomingSongs = Array.isArray(req.body.songs) ? req.body.songs : []
      const incomingRoutines = Array.isArray(req.body.routines) ? req.body.routines : []
      const incomingProgress = Array.isArray(req.body.progress) ? req.body.progress : []

      if (incomingSongs.length === 0 && incomingRoutines.length === 0 && incomingProgress.length === 0) {
        return res.status(400).json({ error: 'No se enviaron datos para importar' })
      }

      const userId = req.user.id
      const imported = { songs: 0, routines: 0, progress: 0 }
      const skipped = { songs: 0, routines: 0 }

      // 1. Merge sin pérdida de Canciones
      if (incomingSongs.length > 0) {
        const { data: existingSongs, error: songsFetchErr } = await req.supabase
          .from('songs')
          .select('id, title, artist, content')
          .eq('user_id', userId)

        if (songsFetchErr) throw songsFetchErr

        const byKey = new Map()
        for (const s of existingSongs || []) {
          byKey.set(songKey(s.title, s.artist), s)
        }

        const songsToInsert = []
        const seenBatch = new Set()

        for (const item of incomingSongs) {
          const key = songKey(item.title, item.artist)
          if (seenBatch.has(key)) {
            skipped.songs += 1
            continue
          }
          seenBatch.add(key)

          const localContent = (item.content || '').trim()
          const cloudMatch = byKey.get(key)

          if (!cloudMatch) {
            songsToInsert.push({
              user_id: userId,
              title: item.title.trim(),
              artist: item.artist.trim(),
              content: item.content || '',
              songsterr_id: item.songsterrId || null
            })
            continue
          }

          const cloudContent = (cloudMatch.content || '').trim()
          if (!localContent || localContent === cloudContent || cloudContent.includes(localContent)) {
            skipped.songs += 1
            continue
          }

          const mergedContent = cloudContent
            ? `${cloudContent}${NOTES_MERGE_SEPARATOR}${localContent}`.slice(0, 20000)
            : localContent.slice(0, 20000)

          const { error: updErr } = await req.supabase
            .from('songs')
            .update({ content: mergedContent })
            .eq('id', cloudMatch.id)
            .eq('user_id', userId)

          if (updErr) throw updErr
          cloudMatch.content = mergedContent
          imported.songs += 1
        }

        if (songsToInsert.length > 0) {
          const { error: insErr } = await req.supabase
            .from('songs')
            .insert(songsToInsert)
          if (insErr) throw insErr
          imported.songs += songsToInsert.length
        }
      }

      // 2. Merge sin pérdida de Rutinas
      if (incomingRoutines.length > 0) {
        const { data: existingRoutines, error: rFetchErr } = await req.supabase
          .from('routines')
          .select('id, name, exercises')
          .eq('user_id', userId)

        if (rFetchErr) throw rFetchErr

        const existingList = existingRoutines || []
        const routinesToInsert = []

        for (const item of incomingRoutines) {
          const cleanName = item.name.trim()
          const cleanEx = sanitizeExercises(item.exercises)
          const sig = exercisesSignature(cleanEx)

          const exactDup = existingList.some(
            r =>
              (r.name.trim().toLowerCase() === cleanName.toLowerCase() ||
                r.name.trim().toLowerCase() === `${cleanName.toLowerCase()} (local)`) &&
              exercisesSignature(r.exercises) === sig
          )

          if (exactDup) {
            skipped.routines += 1
            continue
          }

          const nameCollision = existingList.some(
            r => r.name.trim().toLowerCase() === cleanName.toLowerCase()
          )
          const finalName = nameCollision
            ? `${cleanName.slice(0, 142)} (local)`
            : cleanName

          const row = {
            user_id: userId,
            name: finalName,
            exercises: cleanEx
          }
          routinesToInsert.push(row)
          existingList.push(row)
        }

        if (routinesToInsert.length > 0) {
          const { error: rInsErr } = await req.supabase
            .from('routines')
            .insert(routinesToInsert)
          if (rInsErr) throw rInsErr
          imported.routines += routinesToInsert.length
        }
      }

      // 3. Merge de Progreso de Teoría (OR + Math.max)
      if (incomingProgress.length > 0) {
        const { data: existingProg, error: pFetchErr } = await req.supabase
          .from('theory_progress')
          .select('lesson_id, completed, best_score')
          .eq('user_id', userId)

        if (pFetchErr) throw pFetchErr

        const cloudMap = new Map()
        for (const row of existingProg || []) {
          cloudMap.set(row.lesson_id, row)
        }

        const dedupedBatch = new Map()
        for (const item of incomingProgress) {
          const prev = dedupedBatch.get(item.lessonId)
          dedupedBatch.set(item.lessonId, {
            completed: Boolean(prev?.completed) || Boolean(item.completed),
            bestScore: Math.max(prev?.bestScore ?? 0, item.bestScore ?? 100)
          })
        }

        const nowIso = new Date().toISOString()
        const rowsToUpsert = []
        for (const [lessonId, val] of dedupedBatch.entries()) {
          const existing = cloudMap.get(lessonId)
          rowsToUpsert.push({
            user_id: userId,
            lesson_id: lessonId,
            completed: Boolean(existing?.completed) || val.completed,
            best_score: Math.max(existing?.best_score ?? 0, val.bestScore),
            updated_at: nowIso
          })
        }

        if (rowsToUpsert.length > 0) {
          const { error: pUpErr } = await req.supabase
            .from('theory_progress')
            .upsert(rowsToUpsert, { onConflict: 'user_id,lesson_id' })
          if (pUpErr) throw pUpErr
          imported.progress = rowsToUpsert.length
        }
      }

      res.json({ imported, skipped })
    } catch (err) {
      next(err)
    }
  }
)
