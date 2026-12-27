import { Router } from 'express'
import { body, param, validationResult } from 'express-validator'

export const progressRouter = Router()

const handleErrors = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() })
  }
  next()
}

progressRouter.get('/', async (req, res, next) => {
  try {
    const { data, error } = await req.supabase
      .from('theory_progress')
      .select('lesson_id, completed, best_score, updated_at')
      .eq('user_id', req.user.id)

    if (error) throw error
    res.json(data)
  } catch (err) {
    next(err)
  }
})

progressRouter.put('/:lessonId',
  param('lessonId')
    .matches(/^[a-z0-9_-]{1,60}$/i)
    .withMessage('ID de lección inválido'),
  body('completed').isBoolean().withMessage('completed debe ser booleano'),
  body('bestScore').optional().isInt({ min: 0, max: 100 }).withMessage('bestScore debe estar entre 0 y 100'),
  handleErrors,
  async (req, res, next) => {
    try {
      const lessonId = req.params.lessonId
      const { completed, bestScore } = req.body

      const { data: existing } = await req.supabase
        .from('theory_progress')
        .select('best_score, completed')
        .eq('user_id', req.user.id)
        .eq('lesson_id', lessonId)
        .maybeSingle()

      const nextScore = bestScore !== undefined
        ? Math.max(existing?.best_score ?? 0, bestScore)
        : (existing?.best_score ?? 100)

      const nextCompleted = Boolean(existing?.completed) || Boolean(completed)

      const { data, error } = await req.supabase
        .from('theory_progress')
        .upsert({
          user_id: req.user.id,
          lesson_id: lessonId,
          completed: nextCompleted,
          best_score: nextScore,
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id,lesson_id' })
        .select('lesson_id, completed, best_score, updated_at')
        .single()

      if (error) throw error
      res.json(data)
    } catch (err) {
      next(err)
    }
  }
)
