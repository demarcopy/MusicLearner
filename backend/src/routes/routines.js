import { Router } from 'express'
import { body, param, validationResult } from 'express-validator'

export const routinesRouter = Router()

const handleErrors = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() })
  }
  next()
}

function sanitizeExercises(exercises) {
  return exercises.map(e => ({
    name: String(e.name).trim(),
    durationMinutes: Number(e.durationMinutes)
  }))
}

routinesRouter.get('/', async (req, res, next) => {
  try {
    const { data, error } = await req.supabase
      .from('routines')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })

    if (error) throw error
    res.json(data)
  } catch (err) {
    next(err)
  }
})

routinesRouter.get('/:id',
  param('id').isUUID().withMessage('ID inválido'),
  handleErrors,
  async (req, res, next) => {
    try {
      const { data, error } = await req.supabase
        .from('routines')
        .select('*')
        .eq('id', req.params.id)
        .eq('user_id', req.user.id)
        .single()

      if (error) {
        if (error.code === 'PGRST116') {
          return res.status(404).json({ error: 'Rutina no encontrada' })
        }
        throw error
      }
      res.json(data)
    } catch (err) {
      next(err)
    }
  }
)

routinesRouter.post('/',
  body('name').trim().notEmpty().withMessage('El nombre es requerido')
    .isLength({ max: 150 }).withMessage('El nombre no puede superar los 150 caracteres'),
  body('exercises').isArray({ min: 1, max: 30 }).withMessage('Debe incluir entre 1 y 30 ejercicios'),
  body('exercises.*.name').trim().notEmpty().withMessage('Cada ejercicio debe tener nombre')
    .isLength({ max: 150 }).withMessage('El nombre del ejercicio no puede superar los 150 caracteres'),
  body('exercises.*.durationMinutes').isInt({ min: 1, max: 180 }).withMessage('La duración debe estar entre 1 y 180 minutos'),
  handleErrors,
  async (req, res, next) => {
    try {
      const { name, exercises } = req.body
      const { data, error } = await req.supabase
        .from('routines')
        .insert({
          user_id: req.user.id,
          name,
          exercises: sanitizeExercises(exercises)
        })
        .select()
        .single()

      if (error) throw error
      res.status(201).json(data)
    } catch (err) {
      next(err)
    }
  }
)

routinesRouter.put('/:id',
  param('id').isUUID().withMessage('ID inválido'),
  body('name').optional().trim().notEmpty().withMessage('El nombre no puede estar vacío')
    .isLength({ max: 150 }).withMessage('El nombre no puede superar los 150 caracteres'),
  body('exercises').optional().isArray({ min: 1, max: 30 }).withMessage('Debe incluir entre 1 y 30 ejercicios'),
  body('exercises.*.name').if(body('exercises').exists()).trim().notEmpty().withMessage('Cada ejercicio debe tener nombre')
    .isLength({ max: 150 }).withMessage('El nombre del ejercicio no puede superar los 150 caracteres'),
  body('exercises.*.durationMinutes').if(body('exercises').exists()).isInt({ min: 1, max: 180 }).withMessage('La duración debe estar entre 1 y 180 minutos'),
  handleErrors,
  async (req, res, next) => {
    try {
      const updates = {}
      if (req.body.name !== undefined) updates.name = req.body.name
      if (req.body.exercises !== undefined) updates.exercises = sanitizeExercises(req.body.exercises)

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({ error: 'No se enviaron campos para actualizar' })
      }

      const { data, error } = await req.supabase
        .from('routines')
        .update(updates)
        .eq('id', req.params.id)
        .eq('user_id', req.user.id)
        .select()
        .single()

      if (error) {
        if (error.code === 'PGRST116') {
          return res.status(404).json({ error: 'Rutina no encontrada' })
        }
        throw error
      }
      res.json(data)
    } catch (err) {
      next(err)
    }
  }
)

routinesRouter.delete('/:id',
  param('id').isUUID().withMessage('ID inválido'),
  handleErrors,
  async (req, res, next) => {
    try {
      const { data, error } = await req.supabase
        .from('routines')
        .delete()
        .eq('id', req.params.id)
        .eq('user_id', req.user.id)
        .select('id')

      if (error) throw error
      if (!data || data.length === 0) {
        return res.status(404).json({ error: 'Rutina no encontrada' })
      }
      res.status(204).end()
    } catch (err) {
      next(err)
    }
  }
)
