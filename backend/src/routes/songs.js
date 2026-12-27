import { Router } from 'express'
import { body, param, validationResult } from 'express-validator'

export const songsRouter = Router()

const handleErrors = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() })
  }
  next()
}

songsRouter.get('/', async (req, res, next) => {
  try {
    const { data, error } = await req.supabase
      .from('songs')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })

    if (error) throw error
    res.json(data)
  } catch (err) {
    next(err)
  }
})

songsRouter.get('/:id',
  param('id').isUUID().withMessage('ID inválido'),
  handleErrors,
  async (req, res, next) => {
    try {
      const { data, error } = await req.supabase
        .from('songs')
        .select('*')
        .eq('id', req.params.id)
        .eq('user_id', req.user.id)
        .single()

      if (error) {
        if (error.code === 'PGRST116') {
          return res.status(404).json({ error: 'Canción no encontrada' })
        }
        throw error
      }
      res.json(data)
    } catch (err) {
      next(err)
    }
  }
)

songsRouter.post('/',
  body('title').trim().notEmpty().withMessage('El título es requerido')
    .isLength({ max: 150 }).withMessage('El título no puede superar los 150 caracteres'),
  body('artist').trim().notEmpty().withMessage('El artista es requerido')
    .isLength({ max: 150 }).withMessage('El artista no puede superar los 150 caracteres'),
  body('content').optional().isString()
    .isLength({ max: 20000 }).withMessage('El contenido no puede superar los 20.000 caracteres'),
  body('songsterrId').optional({ values: 'null' }).isInt({ min: 1 }).withMessage('songsterrId inválido'),
  handleErrors,
  async (req, res, next) => {
    try {
      const { title, artist, content, songsterrId } = req.body
      const { data, error } = await req.supabase
        .from('songs')
        .insert({
          user_id: req.user.id,
          title,
          artist,
          content: content || '',
          songsterr_id: songsterrId || null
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

songsRouter.put('/:id',
  param('id').isUUID().withMessage('ID inválido'),
  body('title').optional().trim().notEmpty().withMessage('El título no puede estar vacío')
    .isLength({ max: 150 }).withMessage('El título no puede superar los 150 caracteres'),
  body('artist').optional().trim().notEmpty().withMessage('El artista no puede estar vacío')
    .isLength({ max: 150 }).withMessage('El artista no puede superar los 150 caracteres'),
  body('content').optional().isString()
    .isLength({ max: 20000 }).withMessage('El contenido no puede superar los 20.000 caracteres'),
  handleErrors,
  async (req, res, next) => {
    try {
      const updates = {}
      if (req.body.title !== undefined) updates.title = req.body.title
      if (req.body.artist !== undefined) updates.artist = req.body.artist
      if (req.body.content !== undefined) updates.content = req.body.content

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({ error: 'No se enviaron campos para actualizar' })
      }

      const { data, error } = await req.supabase
        .from('songs')
        .update(updates)
        .eq('id', req.params.id)
        .eq('user_id', req.user.id)
        .select()
        .single()

      if (error) {
        if (error.code === 'PGRST116') {
          return res.status(404).json({ error: 'Canción no encontrada' })
        }
        throw error
      }
      res.json(data)
    } catch (err) {
      next(err)
    }
  }
)

songsRouter.delete('/:id',
  param('id').isUUID().withMessage('ID inválido'),
  handleErrors,
  async (req, res, next) => {
    try {
      const { data, error } = await req.supabase
        .from('songs')
        .delete()
        .eq('id', req.params.id)
        .eq('user_id', req.user.id)
        .select('id')

      if (error) throw error
      if (!data || data.length === 0) {
        return res.status(404).json({ error: 'Canción no encontrada' })
      }
      res.status(204).end()
    } catch (err) {
      next(err)
    }
  }
)
